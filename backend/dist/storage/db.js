import { supabase } from '../config/supabase.js';
// Row mappers from Supabase snake_case to TypeScript camelCase
function mapProduct(p) {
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
function mapCategory(c) {
    return {
        id: c.id,
        slug: c.slug,
        nameBn: c.name_bn,
        nameEn: c.name_en || c.name_bn,
        image: c.image,
        itemCount: c.item_count || 0,
        descriptionBn: c.description_bn || '',
        tagline: c.tagline || '',
    };
}
function mapOrder(o) {
    return {
        orderId: o.order_id,
        customerName: o.customer_name,
        phone: o.phone,
        email: o.email || '',
        address: o.address,
        city: o.city,
        deliveryMethod: o.delivery_method || 'regular',
        paymentMethod: o.payment_method || 'cod',
        items: Array.isArray(o.items) ? o.items : JSON.parse(o.items || '[]'),
        subtotal: Number(o.subtotal || 0),
        deliveryFee: Number(o.delivery_fee || 0),
        discount: Number(o.discount || 0),
        total: Number(o.total || 0),
        status: o.status || 'Pending',
        orderDate: o.order_date || (o.created_at ? new Date(o.created_at).toLocaleDateString('bn-BD') : ''),
        notes: o.notes || undefined,
    };
}
function mapCoupon(c) {
    return {
        id: c.id,
        code: c.code,
        discountPercent: Number(c.discount_percent),
        minOrderAmount: Number(c.min_order_amount || 0),
        usageCount: Number(c.usage_count || 0),
        isActive: Boolean(c.is_active),
        expiryDate: c.expiry_date || 'Active',
    };
}
function mapCustomer(c) {
    return {
        id: c.id,
        name: c.name,
        phone: c.phone,
        email: c.email || '',
        city: c.city || '',
        address: c.address || '',
        totalOrders: Number(c.total_orders || 1),
        totalSpent: Number(c.total_spent || 0),
        lastOrderDate: c.last_order_date || 'N/A',
    };
}
function mapSettings(s) {
    return {
        storeName: s.store_name,
        hotline: s.hotline,
        whatsapp: s.whatsapp,
        email: s.email,
        address: s.address,
        deliveryDhaka: Number(s.delivery_dhaka),
        deliveryOutside: Number(s.delivery_outside),
        freeShippingThreshold: Number(s.free_shipping_threshold),
        metaPixelId: s.meta_pixel_id || '',
        isStoreOpen: Boolean(s.is_store_open),
        announcementText: s.announcement_text || '',
    };
}
// Pure Database Layer connected directly to PostgreSQL via Supabase
class SupabaseDatabase {
    // --- PRODUCTS ---
    products = {
        getAll: async () => {
            const { data, error } = await supabase.from('products').select('*');
            if (error) {
                console.error('Error fetching products from DB:', error.message);
                return [];
            }
            return (data || []).map(mapProduct);
        },
        getBySlug: async (slug) => {
            const { data, error } = await supabase.from('products').select('*').eq('slug', slug).maybeSingle();
            if (error || !data)
                return null;
            return mapProduct(data);
        },
        getById: async (id) => {
            const { data, error } = await supabase.from('products').select('*').eq('id', id).maybeSingle();
            if (error || !data)
                return null;
            return mapProduct(data);
        },
        create: async (product) => {
            const newId = product.id || `prod-${Date.now()}`;
            const payload = {
                id: newId,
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
            };
            const { data, error } = await supabase.from('products').insert(payload).select().single();
            if (error) {
                console.error('Error inserting product into DB:', error.message);
                return null;
            }
            return mapProduct(data);
        },
        update: async (id, updates) => {
            const payload = {};
            if (updates.nameBn !== undefined)
                payload.name_bn = updates.nameBn;
            if (updates.nameEn !== undefined)
                payload.name_en = updates.nameEn;
            if (updates.slug !== undefined)
                payload.slug = updates.slug;
            if (updates.category !== undefined)
                payload.category = updates.category;
            if (updates.categoryNameBn !== undefined)
                payload.category_name_bn = updates.categoryNameBn;
            if (updates.price !== undefined)
                payload.price = updates.price;
            if (updates.originalPrice !== undefined)
                payload.original_price = updates.originalPrice;
            if (updates.discountPercent !== undefined)
                payload.discount_percent = updates.discountPercent;
            if (updates.unit !== undefined)
                payload.unit = updates.unit;
            if (updates.stockCount !== undefined)
                payload.stock_count = updates.stockCount;
            if (updates.inStock !== undefined)
                payload.in_stock = updates.inStock;
            if (updates.featured !== undefined)
                payload.featured = updates.featured;
            if (updates.image !== undefined)
                payload.image = updates.image;
            if (updates.gallery !== undefined)
                payload.gallery = updates.gallery;
            if (updates.sourceLocation !== undefined)
                payload.source_location = updates.sourceLocation;
            if (updates.shortDescBn !== undefined)
                payload.short_desc_bn = updates.shortDescBn;
            if (updates.fullDescBn !== undefined)
                payload.full_desc_bn = updates.fullDescBn;
            const { data, error } = await supabase.from('products').update(payload).eq('id', id).select().single();
            if (error || !data)
                return null;
            return mapProduct(data);
        },
        updateStock: async (id, stockCount, inStock) => {
            const updatePayload = { stock_count: stockCount };
            if (typeof inStock === 'boolean')
                updatePayload.in_stock = inStock;
            const { data, error } = await supabase.from('products').update(updatePayload).eq('id', id).select().single();
            if (error) {
                console.error('Error updating stock in DB:', error.message);
                return null;
            }
            return mapProduct(data);
        },
        delete: async (id) => {
            const { error } = await supabase.from('products').delete().eq('id', id);
            return !error;
        },
    };
    // --- CATEGORIES ---
    categories = {
        getAll: async () => {
            const { data, error } = await supabase.from('categories').select('*').order('id', { ascending: true });
            if (error) {
                console.error('Error fetching categories from DB:', error.message);
                return [];
            }
            return (data || []).map(mapCategory);
        },
        getBySlug: async (slug) => {
            const { data, error } = await supabase.from('categories').select('*').eq('slug', slug).maybeSingle();
            if (error || !data)
                return null;
            return mapCategory(data);
        },
        create: async (category) => {
            const newId = category.id || `cat-${Date.now()}`;
            const { data, error } = await supabase
                .from('categories')
                .upsert({
                id: newId,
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
            if (error || !data) {
                console.error('Error creating category in DB:', error?.message);
                return null;
            }
            return mapCategory(data);
        },
        update: async (id, updates) => {
            const payload = {};
            if (updates.slug !== undefined)
                payload.slug = updates.slug;
            if (updates.nameBn !== undefined)
                payload.name_bn = updates.nameBn;
            if (updates.nameEn !== undefined)
                payload.name_en = updates.nameEn;
            if (updates.image !== undefined)
                payload.image = updates.image;
            if (updates.itemCount !== undefined)
                payload.item_count = updates.itemCount;
            if (updates.descriptionBn !== undefined)
                payload.description_bn = updates.descriptionBn;
            if (updates.tagline !== undefined)
                payload.tagline = updates.tagline;
            const { data, error } = await supabase.from('categories').update(payload).eq('id', id).select().single();
            if (error || !data)
                return null;
            return mapCategory(data);
        },
        delete: async (id) => {
            const { error } = await supabase.from('categories').delete().eq('id', id);
            return !error;
        },
    };
    // --- ORDERS ---
    orders = {
        getAll: async () => {
            const { data, error } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
            if (error) {
                console.error('Error fetching orders from DB:', error.message);
                return [];
            }
            return (data || []).map(mapOrder);
        },
        getById: async (orderId) => {
            const { data, error } = await supabase.from('orders').select('*').eq('order_id', orderId).maybeSingle();
            if (error || !data)
                return null;
            return mapOrder(data);
        },
        create: async (order) => {
            const { data, error } = await supabase.from('orders').insert({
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
            }).select().single();
            if (error) {
                console.error('Error creating order in DB:', error.message);
                return null;
            }
            // Reduce stock for each ordered item
            for (const item of order.items || []) {
                const prodId = item?.product?.id;
                const qty = Math.max(1, Number(item?.quantity) || 1);
                if (!prodId)
                    continue;
                const { data: prodRow } = await supabase
                    .from('products')
                    .select('id, stock_count')
                    .eq('id', prodId)
                    .maybeSingle();
                if (prodRow) {
                    const nextStock = Math.max(0, Number(prodRow.stock_count ?? 0) - qty);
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
            // Upsert customer automatically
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
            return mapOrder(data);
        },
        updateStatus: async (orderId, status) => {
            const { data: existingOrder } = await supabase
                .from('orders')
                .select('status, items')
                .eq('order_id', orderId)
                .maybeSingle();
            const { data, error } = await supabase.from('orders').update({ status }).eq('order_id', orderId).select().single();
            if (error) {
                console.error('Error updating order status in DB:', error.message);
                return null;
            }
            const prevStatus = existingOrder?.status;
            const items = Array.isArray(existingOrder?.items) ? existingOrder.items : [];
            const deltaSign = prevStatus !== 'Cancelled' && status === 'Cancelled'
                ? 1
                : prevStatus === 'Cancelled' && status !== 'Cancelled'
                    ? -1
                    : 0;
            if (deltaSign !== 0) {
                for (const item of items) {
                    const prodId = item?.product?.id;
                    const qty = Math.max(1, Number(item?.quantity) || 1);
                    if (!prodId)
                        continue;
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
            return mapOrder(data);
        },
        delete: async (orderId) => {
            const { error } = await supabase.from('orders').delete().eq('order_id', orderId);
            return !error;
        },
    };
    // --- CUSTOMERS ---
    customers = {
        getAll: async () => {
            const { data, error } = await supabase.from('customers').select('*');
            if (error) {
                console.error('Error fetching customers from DB:', error.message);
                return [];
            }
            return (data || []).map(mapCustomer);
        },
    };
    // --- COUPONS ---
    coupons = {
        getAll: async () => {
            const { data, error } = await supabase.from('coupons').select('*');
            if (error) {
                console.error('Error fetching coupons from DB:', error.message);
                return [];
            }
            return (data || []).map(mapCoupon);
        },
        getByCode: async (code) => {
            const { data, error } = await supabase
                .from('coupons')
                .select('*')
                .ilike('code', code.trim().toUpperCase())
                .eq('is_active', true)
                .maybeSingle();
            if (error || !data)
                return null;
            return mapCoupon(data);
        },
        create: async (coupon) => {
            const { data, error } = await supabase.from('coupons').upsert({
                id: coupon.id,
                code: coupon.code.toUpperCase().trim(),
                discount_percent: coupon.discountPercent,
                min_order_amount: coupon.minOrderAmount,
                usage_count: coupon.usageCount || 0,
                is_active: coupon.isActive ?? true,
                expiry_date: coupon.expiryDate,
            }).select().single();
            if (error) {
                console.error('Error creating coupon in DB:', error.message);
                return null;
            }
            return mapCoupon(data);
        },
        delete: async (id) => {
            const { error } = await supabase.from('coupons').delete().eq('id', id);
            return !error;
        },
    };
    // --- SETTINGS ---
    settings = {
        get: async () => {
            const { data, error } = await supabase.from('store_settings').select('*').limit(1).maybeSingle();
            if (error || !data)
                return null;
            return mapSettings(data);
        },
        update: async (newSettings) => {
            const { data, error } = await supabase.from('store_settings').upsert({
                id: 1,
                store_name: newSettings.storeName,
                hotline: newSettings.hotline,
                whatsapp: newSettings.whatsapp,
                email: newSettings.email,
                address: newSettings.address,
                delivery_dhaka: newSettings.deliveryDhaka,
                delivery_outside: newSettings.deliveryOutside,
                free_shipping_threshold: newSettings.freeShippingThreshold,
                meta_pixel_id: newSettings.metaPixelId,
                is_store_open: newSettings.isStoreOpen,
                announcement_text: newSettings.announcementText,
                updated_at: new Date().toISOString(),
            }).select().single();
            if (error) {
                console.error('Error updating store_settings in DB:', error.message);
                return null;
            }
            return mapSettings(data);
        },
    };
    // --- CONTACT MESSAGES ---
    messages = {
        getAll: async () => {
            const { data, error } = await supabase.from('contact_messages').select('*').order('created_at', { ascending: false });
            if (error)
                return [];
            return data || [];
        },
        create: async (msg) => {
            const { error } = await supabase.from('contact_messages').insert({
                id: msg.id,
                name: msg.name,
                phone: msg.phone,
                email: msg.email,
                subject: msg.subject,
                message: msg.message,
            });
            return !error;
        },
    };
    // --- NEWSLETTER SUBSCRIBERS ---
    subscribers = {
        getAll: async () => {
            const { data, error } = await supabase.from('newsletter_subscribers').select('*').order('subscribed_at', { ascending: false });
            if (error)
                return [];
            return (data || []).map((s) => ({
                id: s.id,
                email: s.email,
                subscribedAt: s.subscribed_at,
            }));
        },
        create: async (email) => {
            const { error } = await supabase.from('newsletter_subscribers').upsert({
                id: `sub-${Date.now()}`,
                email: email.toLowerCase().trim(),
            }, { onConflict: 'email' });
            return !error;
        },
    };
}
export const db = new SupabaseDatabase();
