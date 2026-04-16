interface ProductPageProps {
  params: { productId: string };
}

export default function ProductPage({ params }: ProductPageProps) {
  const { productId } = params;
  return <main>Product {productId}</main>;
}
