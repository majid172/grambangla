import React from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { api } from '@/lib/api';
import ProductDetailClient from './ProductDetailClient';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const result = await api.products.getBySlugOrId(slug);
  const product = result?.data;

  if (!product) {
    return {
      title: 'পণ্য পাওয়া যায়নি - গ্রামবাংলা',
    };
  }

  return {
    title: `${product.nameBn} - গ্রামবাংলা | খাঁটি খাবার`,
    description: product.shortDescBn,
    openGraph: {
      title: `${product.nameBn} | গ্রামবাংলা`,
      description: product.shortDescBn,
      images: [product.image],
    },
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const result = await api.products.getBySlugOrId(slug);

  if (!result || !result.data) {
    notFound();
  }

  return <ProductDetailClient product={result.data} relatedProducts={result.related || []} />;
}
