import { Metadata } from "next";
import prisma from "@/lib/prisma";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;

  try {
    const product = await prisma.product.findUnique({
      where: { id },
      select: {
        name: true,
        description: true,
        imageUrl: true,
        promoPrice: true,
        price: true,
      }
    });

    if (!product) {
      return {
        title: "Produk Tidak Ditemukan | Afril's Store",
      };
    }

    const activePrice = product.promoPrice || product.price;

    return {
      title: `${product.name} - Rp ${activePrice.toLocaleString('id-ID')} | Afril's Store`,
      description: product.description.substring(0, 160) + "...",
      openGraph: {
        title: product.name,
        description: `Beli ${product.name} seharga Rp ${activePrice.toLocaleString('id-ID')} hanya di Afril's Store.`,
        images: product.imageUrl ? [{ url: product.imageUrl }] : [],
        type: "website",
      },
      twitter: {
        card: "summary_large_image",
        title: product.name,
        description: `Beli ${product.name} seharga Rp ${activePrice.toLocaleString('id-ID')} hanya di Afril's Store.`,
        images: product.imageUrl ? [product.imageUrl] : [],
      }
    };
  } catch (error) {
    return {
      title: "Product | Afril's Store",
    };
  }
}

export default function ProductLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
