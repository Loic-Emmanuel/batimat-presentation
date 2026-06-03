import {
  mysqlTable,
  int,
  varchar,
  text,
  boolean,
  timestamp,
  date,
  mysqlEnum,
} from 'drizzle-orm/mysql-core'
import { relations } from 'drizzle-orm'

// USERS
export const users = mysqlTable('users', {
  id:          int('id').autoincrement().primaryKey(),
  nom:         varchar('nom', { length: 30 }).notNull(),
  prenom:      varchar('prenom', { length: 100 }).notNull(),
  email:       varchar('email', { length: 150 }).notNull().unique(),
  password:    varchar('password', { length: 255 }).notNull(),
  role:        mysqlEnum('role', ['admin', 'editeur']).default('editeur'),
  token:       varchar('token', { length: 255 }),
  remember_me: boolean('remember_me').default(false),
  created_at:  timestamp('created_at').defaultNow(),
})

// CATEGORIES
export const categories = mysqlTable('categories', {
  id:   int('id').autoincrement().primaryKey(),
  nom:  varchar('nom', { length: 100 }).notNull().unique(),
  slug: varchar('slug', { length: 100 }).notNull().unique(),
})

// TYPE TRAVAUX
export const type_travaux = mysqlTable('type_travaux', {
  id:   int('id').autoincrement().primaryKey(),
  nom:  varchar('nom', { length: 100 }).notNull().unique(),
  slug: varchar('slug', { length: 100 }).notNull().unique(),
})

// ARTICLES
export const articles = mysqlTable('articles', {
  id:           int('id').autoincrement().primaryKey(),
  titre:        varchar('titre', { length: 200 }).notNull(),
  slug:         varchar('slug', { length: 200 }).notNull().unique(),
  extrait:      varchar('extrait', { length: 300 }),
  contenu:      text('contenu').notNull(),
  image:        varchar('image', { length: 255 }),
  categorie_id: int('categorie_id').references(() => categories.id),
  auteur_id:    int('auteur_id').references(() => users.id),
  publie:       boolean('publie').default(false),
  publie_le:    timestamp('publie_le'),
  created_at:   timestamp('created_at').defaultNow(),
  updated_at:   timestamp('updated_at').defaultNow().onUpdateNow(),
})

// PROJETS
export const projets = mysqlTable('projets', {
  id:               int('id').autoincrement().primaryKey(),
  titre:            varchar('titre', { length: 200 }).notNull(),
  slug:             varchar('slug', { length: 200 }).notNull().unique(),
  description:      text('description').notNull(),
  image_principale: varchar('image_principale', { length: 255 }),
  localisation:     varchar('localisation', { length: 255 }),
  type_travaux_id:  int('type_travaux_id').references(() => type_travaux.id),
  date_realisation: date('date_realisation'),
  publie:           boolean('publie').default(false),
  created_at:       timestamp('created_at').defaultNow(),
  updated_at:       timestamp('updated_at').defaultNow().onUpdateNow(),
})

// PROJETS IMAGES
export const projets_images = mysqlTable('projets_images', {
  id:        int('id').autoincrement().primaryKey(),
  projet_id: int('projet_id').notNull().references(() => projets.id),
  url:       varchar('url', { length: 255 }).notNull(),
  alt:       varchar('alt', { length: 150 }),
  ordre:     int('ordre').default(0),
})

// SERVICES
export const services = mysqlTable('services', {
  id:          int('id').autoincrement().primaryKey(),
  titre:       varchar('titre', { length: 200 }).notNull(),
  description: text('description').notNull(),
  icone:       varchar('icone', { length: 100 }),
  ordre:       int('ordre').default(0),
  created_at:  timestamp('created_at').defaultNow(),
  updated_at:  timestamp('updated_at').defaultNow().onUpdateNow(),
})

// PARTENAIRES
export const partenaires = mysqlTable('partenaires', {
  id:                 int('id').autoincrement().primaryKey(),
  nom:                varchar('nom', { length: 160 }).notNull(),
  description:        text('description').notNull(),
  logo:               varchar('logo', { length: 255 }),
  site_web:           varchar('site_web', { length: 255 }),
  type_collaboration: varchar('type_collaboration', { length: 120 }),
  localisation:       varchar('localisation', { length: 150 }),
  ordre:              int('ordre').default(0),
  mise_en_avant:      boolean('mise_en_avant').default(false),
  actif:              boolean('actif').default(true),
  created_at:         timestamp('created_at').defaultNow(),
  updated_at:         timestamp('updated_at').defaultNow().onUpdateNow(),
})

// CONTACTS
export const contacts = mysqlTable('contacts', {
  id:         int('id').autoincrement().primaryKey(),
  nom:        varchar('nom', { length: 100 }).notNull(),
  email:      varchar('email', { length: 150 }).notNull(),
  telephone:  varchar('telephone', { length: 20 }),
  sujet:      mysqlEnum('sujet', ['devis', 'information', 'partenariat', 'autre']).notNull().default('information'),
  message:    text('message').notNull(),
  lu:         boolean('lu').default(false),
  created_at: timestamp('created_at').defaultNow(),
})

// RELATIONS
export const articlesRelations = relations(articles, ({ one }) => ({
  categorie: one(categories, {
    fields:     [articles.categorie_id],
    references: [categories.id],
  }),
  auteur: one(users, {
    fields:     [articles.auteur_id],
    references: [users.id],
  }),
}))

export const projetsRelations = relations(projets, ({ one, many }) => ({
  type_travaux: one(type_travaux, {
    fields:     [projets.type_travaux_id],
    references: [type_travaux.id],
  }),
  images: many(projets_images),
}))

export const projetsImagesRelations = relations(projets_images, ({ one }) => ({
  projet: one(projets, {
    fields:     [projets_images.projet_id],
    references: [projets.id],
  }),
}))
