import { Dashboard } from '@/components/dashboard/dashboard';
import { publications } from '@/lib/data';

export default function Home() {
  return <Dashboard publications={publications} />;
}

    