ALTER TABLE public.food_entries ADD COLUMN alcohol_g numeric NOT NULL DEFAULT 0 CHECK (alcohol_g >= 0);
ALTER TABLE public.food_favorites ADD COLUMN alcohol_g numeric NOT NULL DEFAULT 0 CHECK (alcohol_g >= 0);
