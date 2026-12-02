import HomeContent from './HomeContent';
import { createClient } from '../lib/supabase/server';

export default async function HomePage() {
  let featured = [];

  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('establishments')
      .select(`
        id, name, description, location, city, category, image_url, tags,
        rating_average, review_count,
        bookable_items!inner (unit_price, currency, pricing_unit, is_active)
      `)
      .eq('is_active', true)
      .eq('bookable_items.is_active', true)
      .order('rating_average', { ascending: false })
      .order('review_count', { ascending: false });

    featured = ['hotels', 'restaurants', 'experiences']
      .map((category) => data?.find((item) => item.category === category))
      .filter(Boolean)
      .map((item) => ({ ...item, ...item.bookable_items[0], bookable_items: undefined }));
  } catch {
    // The landing remains available when Supabase is temporarily unreachable.
  }

  return <HomeContent featured={featured} />;
}
