import { redirect } from 'next/navigation';

export default function WithdrawalsRedirectPage() {
  redirect('/profile/wallet');
}
