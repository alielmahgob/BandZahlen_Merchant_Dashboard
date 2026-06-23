import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from '@/features/shared/components/Layout';
import { ToastHost } from '@/features/shared/components/ToastHost';
import { CheckoutPage } from '@/features/checkout/CheckoutPage';
import { PurchasesPage } from '@/features/purchases/PurchasesPage';
import { WithdrawalsPage } from '@/features/withdrawals/WithdrawalsPage';

export default function App() {
  return (
    <>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/checkout" replace />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/purchases" element={<PurchasesPage />} />
          <Route path="/withdrawals" element={<WithdrawalsPage />} />
          <Route path="*" element={<Navigate to="/checkout" replace />} />
        </Routes>
      </Layout>
      <ToastHost />
    </>
  );
}
