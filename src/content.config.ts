import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Singletons — one YAML file each under src/content/site/.
// Every field here is Decap-editable; keep public/admin/config.yml in sync.

const settings = defineCollection({
  loader: glob({ pattern: 'settings.yaml', base: './src/content/site' }),
  schema: z.object({
    businessName: z.string(),
    tagline: z.string(),
    // NAP — must match the visible page AND the JSON-LD exactly
    phone: z.string(),
    whatsapp: z.string().optional(),
    email: z.string().optional(),
    address: z.object({
      street: z.string(),
      locality: z.string(),
      region: z.string(),
      postalCode: z.string(),
      country: z.string().default('AR'),
    }),
    geo: z.object({ latitude: z.number(), longitude: z.number() }).optional(),
    hours: z.array(
      z.object({
        days: z.string(),
        opens: z.string(),
        closes: z.string(),
      })
    ),
    priceRange: z.string().optional(),
    socials: z.array(z.object({ label: z.string(), url: z.string().url() })).default([]),
    schemaType: z.string().default('AutoDealer'),
    seo: z.object({
      titleSuffix: z.string(),
      description: z.string().max(160),
      ogImage: z.string().optional(),
    }),
  }),
});

const hero = defineCollection({
  loader: glob({ pattern: 'hero.yaml', base: './src/content/site' }),
  schema: z.object({
    headline: z.string(),
    subheadline: z.string(),
    badges: z.array(z.string()).default([]),
    ctaLabel: z.string(),
    ctaHref: z.string(),
  }),
});

// Selling-point blocks (Permuta / Financiación) — one YAML per block.
const sellingPoints = defineCollection({
  loader: glob({ pattern: 'selling-points.yaml', base: './src/content/site' }),
  schema: z.object({
    blocks: z.array(
      z.object({
        title: z.string(),
        text: z.string(),
        ctaLabel: z.string().optional(),
      })
    ),
  }),
});

// Inventory — one markdown file per vehicle. Body = full description.

const vehicles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/vehicles' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(), // "Volkswagen Vento 1.4 T Highline"
      marca: z.string(), // drives the Marca filter facet
      year: z.number(),
      km: z.number(),
      price: z.string().optional(), // display string — empty renders "Consultar precio"
      fuel: z.enum(['nafta', 'diesel', 'gnc', 'híbrido', 'eléctrico']).default('nafta'),
      transmission: z.enum(['manual', 'automática']).default('manual'),
      images: z.array(z.object({ src: image(), alt: z.string().optional() })).default([]),
      featured: z.boolean().default(false),
      sold: z.boolean().default(false), // true → card stays with VENDIDO badge
      order: z.number().default(0),
    }),
});

const testimonials = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/testimonials' }),
  schema: z.object({
    author: z.string(),
    quote: z.string(),
    rating: z.number().min(1).max(5).optional(),
    order: z.number().default(0),
  }),
});

export const collections = { settings, hero, sellingPoints, vehicles, testimonials };
