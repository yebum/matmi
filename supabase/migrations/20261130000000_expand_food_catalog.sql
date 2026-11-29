-- The catalog grew from 5 to 60 dishes (src/data/catalog). Accept any catalog-style id instead of
-- a fixed list, so Community Lens reviews work for every dish. The app still validates ids client-side.
alter table public.food_experience_reviews drop constraint if exists food_experience_reviews_food_id_check;
alter table public.food_experience_reviews add constraint food_experience_reviews_food_id_check
  check (food_id ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(food_id) <= 40);
