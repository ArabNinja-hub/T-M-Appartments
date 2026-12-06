-- Placeholder seed data for Supabase (mirrors the local SQLite pre-launch seed).
-- Safe to run after 0001_initial_schema.sql. All items are flagged is_placeholder = true.

insert into public.site_settings (id) values ('default') on conflict (id) do nothing;

insert into public.apartments (
  id, slug, name, tagline, summary, description, max_guests, bedrooms, beds, bathrooms,
  currency, amenities, features, ideal_for, is_featured, is_published, is_placeholder, sort_order
)
values
  (
    '11111111-1111-4111-8111-111111111101',
    'one-bedroom-apartment',
    'One-Bedroom Apartment',
    'Sample layout · Ideal for solo travellers & couples',
    'A self-contained one-bedroom layout with a separate lounge, equipped kitchen and a dedicated corner for work or quiet mornings.',
    E'This sample one-bedroom layout illustrates the style of self-contained stay T & M Apartments is designed to offer: a calm bedroom separated from the living space, a practical kitchen for preparing meals on your own schedule, and comfortable seating for unwinding or working remotely.\n\nFinal bedroom sizes, bed configurations and included amenities are being confirmed with the property owner and will be updated before launch.',
    2, 1, '1 bed (configuration to be confirmed)', 1, 'ZMW',
    '["wifi","full-kitchen","air-conditioning","smart-tv","workspace","hot-shower","refrigerator","tea-coffee","secure-parking","secure-access"]'::jsonb,
    '["Separate bedroom and living area","Self-catering kitchen and dining space","Work-friendly desk nook","Fresh linen and towels provided"]'::jsonb,
    '["Business trips","Couples","Solo extended stays"]'::jsonb,
    true, true, true, 1
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    'two-bedroom-apartment',
    'Two-Bedroom Apartment',
    'Sample layout · Extra space for families & colleagues',
    'A generous two-bedroom layout with an open-plan living and dining area, giving families or travelling colleagues room to gather and privacy to rest.',
    E'This sample two-bedroom layout shows how a larger apartment stay can balance shared time and personal space: two separate bedrooms, an open-plan lounge and dining area, and an equipped kitchen suited to longer visits.\n\nFinal occupancy limits, bed arrangements and amenity inclusions are being confirmed with the property owner.',
    4, 2, '2 beds (configuration to be confirmed)', 2, 'ZMW',
    '["wifi","full-kitchen","air-conditioning","smart-tv","workspace","hot-shower","refrigerator","tea-coffee","secure-parking","secure-access","laundry","ensuite"]'::jsonb,
    '["Two separate bedrooms for added privacy","Open-plan lounge and six-seat dining layout","Equipped kitchen for family meals","Suited to short breaks and longer stays"]'::jsonb,
    '["Families","Colleagues travelling together","Relocations & longer stays"]'::jsonb,
    true, true, true, 2
  )
on conflict (slug) do nothing;

insert into public.property_images (apartment_id, url, alt, category, is_cover, sort_order, is_placeholder)
values
  ('11111111-1111-4111-8111-111111111101', '/images/placeholders/one-bedroom-suite.jpg', 'Placeholder photo of a serene apartment bedroom with crisp white bedding and warm bedside lighting', 'bedrooms', true, 1, true),
  ('11111111-1111-4111-8111-111111111101', '/images/placeholders/one-bedroom-living.jpg', 'Placeholder photo of a warm neutral one-bedroom apartment lounge', 'living', false, 2, true),
  ('11111111-1111-4111-8111-111111111101', '/images/placeholders/kitchen-dining.jpg', 'Placeholder photo of a modern equipped apartment kitchen', 'kitchen', false, 3, true),
  ('11111111-1111-4111-8111-111111111101', '/images/placeholders/bathroom-rain-shower.jpg', 'Placeholder photo of a modern apartment bathroom with walk-in rain shower', 'bathrooms', false, 4, true),
  ('11111111-1111-4111-8111-111111111102', '/images/placeholders/two-bedroom-living.jpg', 'Placeholder photo of a spacious open-plan apartment lounge and dining area', 'living', true, 1, true),
  ('11111111-1111-4111-8111-111111111102', '/images/placeholders/two-bedroom-suite.jpg', 'Placeholder photo of a calm second apartment bedroom with desk by the window', 'bedrooms', false, 2, true),
  ('11111111-1111-4111-8111-111111111102', '/images/placeholders/workspace-nook.jpg', 'Placeholder photo of a walnut desk arranged as an apartment workspace', 'workspace', false, 3, true),
  (null, '/images/placeholders/hero-living.jpg', 'Placeholder photo of a sunlit open-plan apartment living and dining space', 'living', false, 1, true),
  (null, '/images/placeholders/exterior-courtyard.jpg', 'Placeholder photo of a contemporary low-rise apartment building and landscaped courtyard at dusk', 'exterior', false, 2, true);
