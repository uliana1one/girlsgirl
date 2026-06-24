import type { GlobalConfig } from 'payload'

import { isLoggedIn, publicRead } from '@/lib/cms/payload-access'

import { linkFields } from './fields/link'

export const SfPage: GlobalConfig = {
  slug: 'sf-page',
  label: 'SF services page',
  access: {
    read: publicRead,
    update: isLoggedIn,
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'General',
          fields: [
            { name: 'cityName', type: 'text', required: true, defaultValue: 'San Francisco' },
            { name: 'citySlug', type: 'text', required: true, defaultValue: 'sf' },
            { name: 'cityState', type: 'text', required: true, defaultValue: 'CA' },
            { name: 'pageTitle', type: 'text' },
            { name: 'pageSubtitle', type: 'textarea' },
            { name: 'metaTitle', type: 'text' },
            { name: 'metaDescription', type: 'textarea' },
          ],
        },
        {
          label: 'Filters & providers',
          fields: [
            {
              name: 'serviceFilters',
              type: 'array',
              fields: [
                { name: 'slug', type: 'text', required: true },
                { name: 'label', type: 'text', required: true },
              ],
            },
            {
              name: 'neighborhoods',
              type: 'array',
              fields: [
                { name: 'slug', type: 'text', required: true },
                { name: 'label', type: 'text', required: true },
              ],
            },
            {
              name: 'sortOptions',
              type: 'array',
              fields: [
                { name: 'value', type: 'text', required: true },
                { name: 'label', type: 'text', required: true },
              ],
            },
            {
              name: 'providers',
              type: 'array',
              fields: [
                { name: 'id', type: 'text', required: true },
                { name: 'initial', type: 'text', required: true },
                { name: 'name', type: 'text', required: true },
                { name: 'role', type: 'text', required: true },
                { name: 'serviceSlug', type: 'text', required: true },
                { name: 'neighborhoodSlug', type: 'text', required: true },
                { name: 'neighborhoodLabel', type: 'text', required: true },
                { name: 'rating', type: 'number', required: true },
                { name: 'jobs', type: 'number', required: true },
                { name: 'ratePerHour', type: 'number', required: true },
                {
                  name: 'colorVar',
                  type: 'select',
                  required: true,
                  options: ['--clay', '--plum', '--sage'],
                },
                {
                  name: 'tags',
                  type: 'array',
                  fields: [
                    { name: 'label', type: 'text', required: true },
                    { name: 'variant', type: 'select', required: true, options: ['clay', 'plum', 'sage'] },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'SEO & FAQ',
          fields: [
            { name: 'internalLinks', type: 'array', fields: linkFields },
            {
              name: 'hoodBrowse',
              type: 'array',
              fields: [
                { name: 'slug', type: 'text', required: true },
                { name: 'label', type: 'text', required: true },
              ],
            },
            {
              name: 'seoProse',
              type: 'array',
              fields: [
                { name: 'heading', type: 'text' },
                { name: 'body', type: 'textarea', required: true },
              ],
            },
            {
              name: 'faq',
              type: 'array',
              fields: [
                { name: 'question', type: 'text', required: true },
                { name: 'answer', type: 'textarea', required: true },
              ],
            },
          ],
        },
      ],
    },
  ],
}
