import { Product, Category, OrderDetails } from '@/types';
import { supabase } from '@/lib/supabase';
import { AdminCoupon, AdminCustomer, StoreSettings } from '@/types';

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers || {}),
      },
    });

    if (!res.ok) {
      throw new Error(`API Error: ${res.statusText}`);
    }

    return await res.json();
  } catch {
    return null;
  }
}

// Helper to map Supabase snake_case product row to Frontend camelCase Product
function mapSupabaseProduct(p: any): Product {
  return {
    id: p.id,
    slug: p.slug,
    nameBn: p.name_bn,
    nameEn: p.name_en || p.name_bn,
    category: p.category,
    categoryNameBn: p.category_name_bn || 'অর্গানিক খাবার',
    shortDescBn: p.short_desc_bn || '',
    fullDescBn: p.full_desc_bn || '',
    price: Number(p.price),
    originalPrice: p.original_price ? Number(p.original_price) : undefined,
    discountPercent: p.discount_percent || 0,
    unit: p.unit || 'প্যাক',
    inStock: Boolean(p.in_stock),
    stockCount: p.stock_count ?? 50,
    rating: Number(p.rating || 5.0),
    reviewCount: p.review_count || 1,
    featured: Boolean(p.featured),
    isBestseller: Boolean(p.is_bestseller),
    organicCertified: Boolean(p.organic_certified),
    image: p.image,
    gallery: Array.isArray(p.gallery) ? p.gallery : (typeof p.gallery === 'string' ? JSON.parse(p.gallery || '[]') : [p.image]),
    badge: p.badge || undefined,
    sourceLocation: p.source_location || 'বাংলাদেশ',
    nutritionalHighlights: Array.isArray(p.nutritional_highlights)
      ? p.nutritional_highlights
      : (typeof p.nutritional_highlights === 'string' ? JSON.parse(p.nutritional_highlights || '[]') : []),
  };
}

export const api = {
  // ==========================================
  // STORAGE (PRODUCT IMAGE UPLOAD)
  // ==========================================
  storage: {
    uploadProductImage: async (blob: Blob, ext = 'webp'): Promise<string | null> => {
      try {
        const fileName = `prod-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error } = await supabase.storage
          .from('product-images')
          .upload(fileName, blob, {
            contentType: blob.type || `image/${ext}`,
            upsert: true,
          });

        if (error) {
          console.warn('Supabase Storage upload fallback to inline image:', error.message);
          return null;
        }

        const { data } = supabase.storage.from('product-images').getPublicUrl(fileName);
        return data?.publicUrl || null;
      } catch (err) {
        console.warn('Supabase Storage upload error:', err);
        return null;
      }
    },
  },

  // ==========================================
  // PRODUCTS (100% DATABASE DRIVEN)
  // ==========================================
  products: {
    getAll: async (query?: { category?: string; search?: string; sort?: string }): Promise<Product[]> => {
      // 1. Direct Supabase Query
      try {
        let builder = supabase.from('products').select('*');
        if (query?.category && query.category !== 'all') {
          builder = builder.eq('category', query.category);
        }
        if (query?.search) {
          builder = builder.or(`name_bn.ilike.%${query.search}%,name_en.ilike.%${query.search}%,slug.ilike.%${query.search}%`);
        }

        const { data, error } = await builder;
        if (!error && data && data.length > 0) {
          let list = data.map(mapSupabaseProduct);
          if (query?.sort === 'price-low') list.sort((a, b) => a.price - b.price);
          else if (query?.sort === 'price-high') list.sort((a, b) => b.price - a.price);
          else if (query?.sort === 'rating') list.sort((a, b) => b.rating - a.rating);
          return list;
        }
      } catch (err) {
        console.warn('Supabase products fetch:', err);
      }

      // 2. Express Backend Query
      const queryString = query ? `?${new URLSearchParams(query as any).toString()}` : '';
      const response = await fetchJson<{ success: boolean; data: Product[] }>(`${API_BASE_URL}/products${queryString}`);
      if (response?.data && response.data.length > 0) return response.data;

      return [];
    },

    getBySlugOrId: async (slugOrId: string): Promise<{ data: Product; related: Product[] } | null> => {
      // 1. Direct Supabase Query
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .or(`slug.eq.${slugOrId},id.eq.${slugOrId}`)
          .limit(1)
          .maybeSingle();

        if (!error && data) {
          const product = mapSupabaseProduct(data);
          const { data: relatedData } = await supabase
            .from('products')
            .select('*')
            .eq('category', product.category)
            .neq('id', product.id)
            .limit(4);

          const related = relatedData ? relatedData.map(mapSupabaseProduct) : [];
          return { data: product, related };
        }
      } catch { }

      // 2. Express Backend Query
      const response = await fetchJson<{ success: boolean; data: Product; related: Product[] }>(
        `${API_BASE_URL}/products/${slugOrId}`
      );
      if (response?.data) return response;

      return null;
    },

    create: async (product: Partial<Product>) => {
      const prodId = product.id || `prod-${Date.now()}`;
      try {
        const { data, error } = await supabase
          .from('products')
          .upsert({
            id: prodId,
            slug: product.slug,
            name_bn: product.nameBn,
            name_en: product.nameEn,
            category: product.category,
            category_name_bn: product.categoryNameBn,
            short_desc_bn: product.shortDescBn,
            full_desc_bn: product.fullDescBn,
            price: product.price,
            original_price: product.originalPrice,
            discount_percent: product.discountPercent,
            unit: product.unit,
            in_stock: product.inStock ?? true,
            stock_count: product.stockCount ?? 50,
            rating: product.rating ?? 5.0,
            review_count: product.reviewCount ?? 1,
            featured: product.featured ?? false,
            is_bestseller: product.isBestseller ?? false,
            organic_certified: product.organicCertified ?? true,
            image: product.image,
            gallery: product.gallery,
            badge: product.badge,
            source_location: product.sourceLocation,
            nutritional_highlights: product.nutritionalHighlights,
          })
          .select()
          .single();

        if (!error && data) {
          return { success: true, data: mapSupabaseProduct(data) };
        }
        if (error) {
          console.error('Supabase product create error:', error.message);
        }
      } catch (err) {
        console.error('Supabase product create exception:', err);
      }

      const res = await fetchJson<{ success: boolean; data: Product }>(`${API_BASE_URL}/products`, {
        method: 'POST',
        body: JSON.stringify(product),
      });
      return res || { success: false, data: product as Product };
    },

    update: async (id: string, updates: Partial<Product>) => {
      try {
        const payload: any = {
          updated_at: new Date().toISOString(),
        };
        if (updates.nameBn !== undefined) payload.name_bn = updates.nameBn;
        if (updates.nameEn !== undefined) payload.name_en = updates.nameEn;
        if (updates.slug !== undefined) payload.slug = updates.slug;
        if (updates.category !== undefined) payload.category = updates.category;
        if (updates.categoryNameBn !== undefined) payload.category_name_bn = updates.categoryNameBn;
        if (updates.price !== undefined) payload.price = updates.price;
        if (updates.originalPrice !== undefined) payload.original_price = updates.originalPrice;
        if (updates.discountPercent !== undefined) payload.discount_percent = updates.discountPercent;
        if (updates.unit !== undefined) payload.unit = updates.unit;
        if (updates.stockCount !== undefined) payload.stock_count = updates.stockCount;
        if (updates.inStock !== undefined) payload.in_stock = updates.inStock;
        if (updates.featured !== undefined) payload.featured = updates.featured;
        if (updates.image !== undefined) payload.image = updates.image;
        if (updates.gallery !== undefined) payload.gallery = updates.gallery;
        if (updates.sourceLocation !== undefined) payload.source_location = updates.sourceLocation;
        if (updates.shortDescBn !== undefined) payload.short_desc_bn = updates.shortDescBn;
        if (updates.fullDescBn !== undefined) payload.full_desc_bn = updates.fullDescBn;

        const { data, error } = await supabase
          .from('products')
          .update(payload)
          .eq('id', id)
          .select()
          .single();

        if (!error && data) {
          return { success: true, data: mapSupabaseProduct(data) };
        }
        if (error) {
          console.error('Supabase product update error:', error.message);
        }
      } catch (err) {
        console.error('Supabase product update exception:', err);
      }

      const res = await fetchJson<{ success: boolean; data: Product }>(`${API_BASE_URL}/products/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
      return res || { success: false, data: updates as Product };
    },

    updateStock: async (id: string, stockCount: number, inStock?: boolean) => {
      try {
        const updatePayload: any = { stock_count: stockCount };
        if (typeof inStock === 'boolean') updatePayload.in_stock = inStock;
        await supabase.from('products').update(updatePayload).eq('id', id);
      } catch { }

      return await fetchJson<{ success: boolean; data: Product }>(`${API_BASE_URL}/products/${id}/stock`, {
        method: 'PATCH',
        body: JSON.stringify({ stockCount, inStock }),
      });
    },

    delete: async (id: string) => {
      try {
        await supabase.from('products').delete().eq('id', id);
      } catch { }

      return await fetchJson<{ success: boolean; message: string }>(`${API_BASE_URL}/products/${id}`, {
        method: 'DELETE',
      });
    },
  },

  // ==========================================
  // CATEGORIES (100% DATABASE DRIVEN)
  // ==========================================
  categories: {
    getAll: async (): Promise<Category[]> => {
      try {
        const { data, error } = await supabase.from('categories').select('*').order('id', { ascending: true });
        if (!error && data && data.length > 0) {
          return data.map((c) => ({
            id: c.id,
            slug: c.slug,
            nameBn: c.name_bn,
            nameEn: c.name_en || c.name_bn,
            image: c.image,
            itemCount: c.item_count || 0,
            descriptionBn: c.description_bn || '',
            tagline: c.tagline || '',
          }));
        }
      } catch { }

      const response = await fetchJson<{ success: boolean; data: Category[] }>(`${API_BASE_URL}/categories`);
      return response?.data || [];
    },

    create: async (category: Partial<Category>): Promise<{ success: boolean; data?: Category }> => {
      const catId = category.id || `cat-${Date.now()}`;
      try {
        const { data, error } = await supabase
          .from('categories')
          .upsert({
            id: catId,
            slug: category.slug,
            name_bn: category.nameBn,
            name_en: category.nameEn || category.nameBn,
            image: category.image || 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=800&q=80',
            item_count: category.itemCount ?? 0,
            description_bn: category.descriptionBn || '',
            tagline: category.tagline || '',
          })
          .select()
          .single();

        if (!error && data) {
          return {
            success: true,
            data: {
              id: data.id,
              slug: data.slug,
              nameBn: data.name_bn,
              nameEn: data.name_en || data.name_bn,
              image: data.image,
              itemCount: data.item_count || 0,
              descriptionBn: data.description_bn || '',
              tagline: data.tagline || '',
            },
          };
        }
        if (error) console.error('Supabase category create error:', error.message);
      } catch (err) {
        console.error('Supabase category create exception:', err);
      }

      const res = await fetchJson<{ success: boolean; data: Category }>(`${API_BASE_URL}/categories`, {
        method: 'POST',
        body: JSON.stringify(category),
      });
      return res || { success: false };
    },

    update: async (id: string, updates: Partial<Category>): Promise<{ success: boolean; data?: Category; error?: string }> => {
      try {
        const payload: any = {};
        if (updates.slug !== undefined) payload.slug = updates.slug;
        if (updates.nameBn !== undefined) payload.name_bn = updates.nameBn;
        if (updates.nameEn !== undefined) payload.name_en = updates.nameEn;
        if (updates.image !== undefined) payload.image = updates.image;
        if (updates.itemCount !== undefined) payload.item_count = updates.itemCount;
        if (updates.descriptionBn !== undefined) payload.description_bn = updates.descriptionBn;
        if (updates.tagline !== undefined) payload.tagline = updates.tagline;

        const { data, error } = await supabase
          .from('categories')
          .update(payload)
          .eq('id', id)
          .select()
          .single();

        if (!error && data) {
          return {
            success: true,
            data: {
              id: data.id,
              slug: data.slug,
              nameBn: data.name_bn,
              nameEn: data.name_en || data.name_bn,
              image: data.image,
              itemCount: data.item_count || 0,
              descriptionBn: data.description_bn || '',
              tagline: data.tagline || '',
            },
          };
        }
        if (error) {
          console.error('Supabase category update error:', error.message);
          const res = await fetchJson<{ success: boolean; data: Category }>(`${API_BASE_URL}/categories/${id}`, {
            method: 'PUT',
            body: JSON.stringify(updates),
          });
          return res || { success: false, error: error.message };
        }
      } catch (err: any) {
        console.error('Supabase category update exception:', err);
      }

      const res = await fetchJson<{ success: boolean; data: Category }>(`${API_BASE_URL}/categories/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
      return res || { success: false };
    },

    delete: async (id: string): Promise<{ success: boolean }> => {
      try {
        const { error } = await supabase.from('categories').delete().eq('id', id);
        if (!error) return { success: true };
        console.error('Supabase category delete error:', error.message);
      } catch (err) {
        console.error('Supabase category delete exception:', err);
      }

      const res = await fetchJson<{ success: boolean }>(`${API_BASE_URL}/categories/${id}`, {
        method: 'DELETE',
      });
      return res || { success: false };
    },
  },

  // ==========================================
  // ORDERS (100% DATABASE DRIVEN)
  // ==========================================
  orders: {
    getAll: async (): Promise<OrderDetails[]> => {
      try {
        const { data, error } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
        if (!error && data && data.length > 0) {
          return data.map((o) => ({
            orderId: o.order_id,
            customerName: o.customer_name,
            phone: o.phone,
            email: o.email || '',
            address: o.address,
            city: o.city,
            deliveryMethod: o.delivery_method || 'regular',
            paymentMethod: o.payment_method || 'cash_on_delivery',
            items: Array.isArray(o.items) ? o.items : JSON.parse(o.items || '[]'),
            subtotal: Number(o.subtotal || 0),
            deliveryFee: Number(o.delivery_fee || 0),
            discount: Number(o.discount || 0),
            total: Number(o.total || 0),
            status: o.status || 'Pending',
            orderDate: o.order_date || (o.created_at ? new Date(o.created_at).toLocaleDateString('bn-BD') : ''),
            notes: o.notes || undefined,
          }));
        }
      } catch { }

      const res = await fetchJson<{ success: boolean; data: OrderDetails[] }>(`${API_BASE_URL}/orders`);
      return res?.data || [];
    },

    create: async (order: OrderDetails) => {
      try {
        const { data, error } = await supabase
          .from('orders')
          .insert({
            order_id: order.orderId,
            customer_name: order.customerName,
            phone: order.phone,
            email: order.email,
            address: order.address,
            city: order.city,
            delivery_method: order.deliveryMethod,
            payment_method: order.paymentMethod,
            items: order.items,
            subtotal: order.subtotal,
            delivery_fee: order.deliveryFee,
            discount: order.discount,
            total: order.total,
            status: order.status || 'Pending',
            order_date: order.orderDate,
            notes: order.notes,
          })
          .select()
          .single();

        if (!error && data) {
          // Reduce stock_count and update in_stock for each ordered item
          for (const item of order.items || []) {
            const prodId = item?.product?.id;
            const qty = Math.max(1, Number(item?.quantity) || 1);
            if (!prodId) continue;

            const { data: prodRow } = await supabase
              .from('products')
              .select('id, stock_count')
              .eq('id', prodId)
              .maybeSingle();

            if (prodRow) {
              const currentStock = Number(prodRow.stock_count ?? 0);
              const nextStock = Math.max(0, currentStock - qty);
              await supabase
                .from('products')
                .update({
                  stock_count: nextStock,
                  in_stock: nextStock > 0,
                  updated_at: new Date().toISOString(),
                })
                .eq('id', prodId);
            }
          }

          // Upsert customer in DB
          await supabase.from('customers').upsert({
            id: `cust-${order.phone.replace(/\D/g, '')}`,
            name: order.customerName,
            phone: order.phone,
            email: order.email || 'N/A',
            city: order.city,
            address: order.address,
            total_orders: 1,
            total_spent: order.total,
            last_order_date: order.orderDate,
          }, { onConflict: 'phone' });

          return { success: true, data: order };
        }
        if (error) console.error('Supabase order create error:', error.message);
      } catch (err) {
        console.error('Supabase order create exception:', err);
      }

      return await fetchJson<{ success: boolean; data: OrderDetails }>(`${API_BASE_URL}/orders`, {
        method: 'POST',
        body: JSON.stringify(order),
      });
    },

    updateStatus: async (orderId: string, status: OrderDetails['status']) => {
      try {
        const { data: existingOrder } = await supabase
          .from('orders')
          .select('status, items')
          .eq('order_id', orderId)
          .maybeSingle();

        const { data, error } = await supabase
          .from('orders')
          .update({ status })
          .eq('order_id', orderId)
          .select()
          .single();

        if (!error && data) {
          const prevStatus = existingOrder?.status;
          const items = Array.isArray(existingOrder?.items) ? existingOrder.items : [];
          // Restore stock when transitioning to Cancelled; re-deduct if reactivated from Cancelled
          const deltaSign =
            prevStatus !== 'Cancelled' && status === 'Cancelled'
              ? 1
              : prevStatus === 'Cancelled' && status !== 'Cancelled'
              ? -1
              : 0;

          if (deltaSign !== 0) {
            for (const item of items) {
              const prodId = item?.product?.id;
              const qty = Math.max(1, Number(item?.quantity) || 1);
              if (!prodId) continue;

              const { data: prodRow } = await supabase
                .from('products')
                .select('id, stock_count')
                .eq('id', prodId)
                .maybeSingle();

              if (prodRow) {
                const nextStock = Math.max(0, Number(prodRow.stock_count ?? 0) + deltaSign * qty);
                await supabase
                  .from('products')
                  .update({
                    stock_count: nextStock,
                    in_stock: nextStock > 0,
                    updated_at: new Date().toISOString(),
                  })
                  .eq('id', prodId);
              }
            }
          }

          return { success: true, data };
        }
      } catch { }

      return await fetchJson<{ success: boolean; data: OrderDetails }>(`${API_BASE_URL}/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
    },

    delete: async (orderId: string): Promise<{ success: boolean; message?: string }> => {
      try {
        const { data, error } = await supabase
          .from('orders')
          .delete()
          .eq('order_id', orderId)
          .select();

        if (!error && data && data.length > 0) {
          return { success: true, message: 'Order deleted successfully' };
        }
        if (error) {
          console.error('Supabase order delete error:', error.message);
        } else {
          console.warn('Supabase order delete affected 0 rows (check RLS DELETE policy on orders).');
        }
      } catch (err) {
        console.error('Supabase order delete exception:', err);
      }

      const res = await fetchJson<{ success: boolean; message: string }>(`${API_BASE_URL}/orders/${orderId}`, {
        method: 'DELETE',
      });
      return res || { success: false, message: 'Database delete failed (check orders DELETE policy)' };
    },
  },

  // ==========================================
  // COUPONS (100% DATABASE DRIVEN)
  // ==========================================
  coupons: {
    getAll: async (): Promise<AdminCoupon[]> => {
      try {
        const { data, error } = await supabase.from('coupons').select('*');
        if (!error && data && data.length > 0) {
          return data.map((c) => ({
            id: c.id,
            code: c.code,
            discountPercent: Number(c.discount_percent),
            minOrderAmount: Number(c.min_order_amount || 0),
            usageCount: Number(c.usage_count || 0),
            isActive: Boolean(c.is_active),
            expiryDate: c.expiry_date || 'Active',
          }));
        }
      } catch { }

      const res = await fetchJson<{ success: boolean; data: AdminCoupon[] }>(`${API_BASE_URL}/coupons`);
      return res?.data || [];
    },

    create: async (coupon: AdminCoupon) => {
      try {
        await supabase.from('coupons').upsert({
          id: coupon.id,
          code: coupon.code.toUpperCase().trim(),
          discount_percent: coupon.discountPercent,
          minOrderAmount: coupon.minOrderAmount,
          usage_count: coupon.usageCount || 0,
          is_active: coupon.isActive ?? true,
          expiry_date: coupon.expiryDate,
        });
      } catch { }

      return await fetchJson<{ success: boolean; data: AdminCoupon }>(`${API_BASE_URL}/coupons`, {
        method: 'POST',
        body: JSON.stringify(coupon),
      });
    },

    delete: async (id: string) => {
      try {
        await supabase.from('coupons').delete().eq('id', id);
      } catch { }

      return await fetchJson<{ success: boolean }>(`${API_BASE_URL}/coupons/${id}`, {
        method: 'DELETE',
      });
    },

    apply: async (code: string, cartTotal: number): Promise<{ success: boolean; message: string; discountPercent?: number; discountAmount?: number }> => {
      const cleanCode = code.trim().toUpperCase();
      try {
        const { data, error } = await supabase
          .from('coupons')
          .select('*')
          .ilike('code', cleanCode)
          .eq('is_active', true)
          .limit(1)
          .maybeSingle();

        if (!error && data) {
          if (cartTotal < Number(data.min_order_amount || 0)) {
            return {
              success: false,
              message: `এই কুপনটির জন্য ন্যূনতম অর্ডার মূল্য ৳${data.min_order_amount} হতে হবে`,
            };
          }
          const percent = Number(data.discount_percent);
          const discountAmount = Math.round((cartTotal * percent) / 100);
          return {
            success: true,
            message: `${percent}% ডিসকাউন্ট কুপন সফলভাবে যুক্ত হয়েছে! 🎉`,
            discountPercent: percent,
            discountAmount,
          };
        }
      } catch { }

      return { success: false, message: 'দুঃখিত, কুপন কোডটি সঠিক নয় বা মেয়াদোত্তীর্ণ' };
    },
  },

  // ==========================================
  // CUSTOMERS (100% DATABASE DRIVEN)
  // ==========================================
  customers: {
    getAll: async (): Promise<AdminCustomer[]> => {
      try {
        const { data, error } = await supabase.from('customers').select('*');
        if (!error && data && data.length > 0) {
          return data.map((c) => ({
            id: c.id,
            name: c.name,
            phone: c.phone,
            email: c.email || '',
            city: c.city || '',
            address: c.address || '',
            totalOrders: Number(c.total_orders || 1),
            totalSpent: Number(c.total_spent || 0),
            lastOrderDate: c.last_order_date || 'N/A',
          }));
        }
      } catch { }

      const res = await fetchJson<{ success: boolean; data: AdminCustomer[] }>(`${API_BASE_URL}/customers`);
      return res?.data || [];
    },
  },

  // ==========================================
  // STORE SETTINGS (100% DATABASE DRIVEN)
  // ==========================================
  settings: {
    get: async (): Promise<{ success: boolean; data: StoreSettings }> => {
      try {
        const { data, error } = await supabase.from('store_settings').select('*').limit(1).maybeSingle();
        if (!error && data) {
          return {
            success: true,
            data: {
              storeName: data.store_name,
              hotline: data.hotline,
              whatsapp: data.whatsapp,
              email: data.email,
              address: data.address,
              deliveryDhaka: Number(data.delivery_dhaka),
              deliveryOutside: Number(data.delivery_outside),
              freeShippingThreshold: Number(data.free_shipping_threshold),
              metaPixelId: data.meta_pixel_id || '',
              isStoreOpen: data.is_store_open,
              announcementText: data.announcement_text || '',
            },
          };
        }
      } catch (err) {
        console.warn('Supabase settings fetch:', err);
      }

      const res = await fetchJson<{ success: boolean; data: StoreSettings }>(`${API_BASE_URL}/settings`);
      if (res?.data) return res;

      return {
        success: true,
        data: {
          storeName: '',
          hotline: '',
          whatsapp: '',
          email: '',
          address: '',
          deliveryDhaka: 70,
          deliveryOutside: 130,
          freeShippingThreshold: 2000,
          metaPixelId: '',
          isStoreOpen: true,
          announcementText: '',
        },
      };
    },

    update: async (settingsData: Partial<StoreSettings>) => {
      let supaSuccess = false;
      try {
        const { error } = await supabase.from('store_settings').upsert({
          id: 1,
          store_name: settingsData.storeName,
          hotline: settingsData.hotline,
          whatsapp: settingsData.whatsapp,
          email: settingsData.email,
          address: settingsData.address,
          delivery_dhaka: Number(settingsData.deliveryDhaka),
          delivery_outside: Number(settingsData.deliveryOutside),
          free_shipping_threshold: Number(settingsData.freeShippingThreshold),
          meta_pixel_id: settingsData.metaPixelId || '',
          is_store_open: settingsData.isStoreOpen,
          announcement_text: settingsData.announcementText || '',
          updated_at: new Date().toISOString(),
        });

        if (!error) supaSuccess = true;
      } catch { }

      const backendRes = await fetchJson<{ success: boolean; data: any }>(`${API_BASE_URL}/settings`, {
        method: 'PUT',
        body: JSON.stringify(settingsData),
      });

      return {
        success: supaSuccess || Boolean(backendRes?.success),
        data: settingsData,
      };
    },
  },

  // ==========================================
  // CONTACT & NEWSLETTER (100% DATABASE DRIVEN)
  // ==========================================
  contact: {
    sendMessage: async (data: { name: string; phone: string; email?: string; subject?: string; message: string }) => {
      try {
        await supabase.from('contact_messages').insert({
          id: `msg-${Date.now()}`,
          name: data.name,
          phone: data.phone,
          email: data.email,
          subject: data.subject || 'সাধারণ জিজ্ঞাসা',
          message: data.message,
        });
      } catch { }

      return await fetchJson<{ success: boolean; message: string }>(`${API_BASE_URL}/contact`, {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },

    subscribeNewsletter: async (email: string) => {
      try {
        await supabase.from('newsletter_subscribers').upsert({
          id: `sub-${Date.now()}`,
          email: email.toLowerCase().trim(),
        }, { onConflict: 'email' });
      } catch { }

      return await fetchJson<{ success: boolean; message: string }>(`${API_BASE_URL}/newsletter`, {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
    },
  },
};
