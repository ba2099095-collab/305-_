/* البيانات التجريبية */
const STORAGE_KEY = 'sufra_beit_keeta_v2';

    const CATEGORIES = [
      { id: 'all', label: 'الكل', icon: '🍽️' },
      { id: 'شعبي', label: 'شعبي', icon: '🍛' },
      { id: 'حلويات', label: 'حلويات', icon: '🍰' },
      { id: 'معجنات', label: 'معجنات', icon: '🥐' },
      { id: 'مشاوي', label: 'مشاوي', icon: '🍢' },
      { id: 'مشروبات', label: 'مشروبات', icon: '🥤' }
    ];

    const ORDER_STEPS = [
      'تم استلام الطلب', 'تم تأكيد الأسرة', 'قيد التجهيز', 'جاهز للاستلام',
      'المندوب في الطريق', 'المندوب استلم الطلب', 'خرج للتوصيل',
      'تم التوصيل'
    ];

    const DEFAULT_STATE = {
      location: 'الدمام - الشاطئ',
      stores: [
        {
          id: 'st_1',
          name: 'مطبخ أم فيصل',
          owner: 'أم فيصل',
          category: 'شعبي',
          city: 'الدمام - الشاطئ',
          rating: 4.9,
          reviews: 342,
          deliveryTime: '25-35 دقيقة',
          deliveryFee: 0,
          isOpen: true,
          cover: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80',
          avatarBg: 'from-amber-400 to-orange-500',
          promo: 'توصيل مجاني',
          products: [
            {
              id: 'p_1',
              name: 'كبسة لحم حاشي بالزبيب',
              price: 68,
              category: 'شعبي',
              desc: 'أرز بسمتي فاخر مع لحم طازج وحشو زبيب ومكسرات محمصة ودقوس بيتي.',
              image: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=500&q=80'
            },
            {
              id: 'p_2',
              name: 'جريش بالسمن البري',
              price: 36,
              category: 'شعبي',
              desc: 'جريش بيتي ساخن محضر على نار هادئة مع كشنة بصل ولمسة سمن بري.',
              image: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=500&q=80'
            },
            {
              id: 'p_7',
              name: 'مرقوق بالخضار واللحم',
              price: 44,
              category: 'شعبي',
              desc: 'عجينة بر طازجة مطبوخة مع خضار موسمية وقطع لحم طرية.',
              image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=500&q=80'
            }
          ]
        },
        {
          id: 'st_2',
          name: 'حلويات لمسات بيتية',
          owner: 'أم سارة',
          category: 'حلويات',
          city: 'الدمام - الفيصلية',
          rating: 4.8,
          reviews: 215,
          deliveryTime: '20-30 دقيقة',
          deliveryFee: 5,
          isOpen: true,
          cover: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80',
          avatarBg: 'from-pink-400 to-rose-500',
          promo: 'خصم 15%',
          products: [
            {
              id: 'p_3',
              name: 'بسبوسة بالقشطة الطازجة',
              price: 45,
              category: 'حلويات',
              desc: 'صينية متوسطة محضرة يومياً مع قطر خفيف وفستق مطحون.',
              image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=500&q=80'
            },
            {
              id: 'p_4',
              name: 'كوكيز محشي نوتيلا (6 حبات)',
              price: 32,
              category: 'حلويات',
              desc: 'طري من الداخل ومقرمش الأطراف يخبز طازجاً عند الطلب.',
              image: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=500&q=80'
            }
          ]
        },
        {
          id: 'st_3',
          name: 'معجنات وفطائر نورة',
          owner: 'نورة العلي',
          category: 'معجنات',
          city: 'الدمام - المزروعية',
          rating: 4.7,
          reviews: 128,
          deliveryTime: '30-40 دقيقة',
          deliveryFee: 7,
          isOpen: false,
          cover: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80',
          avatarBg: 'from-amber-500 to-yellow-600',
          promo: 'مغلق الآن',
          products: [
            {
              id: 'p_5',
              name: 'بوكس فطائر مشكلة (24 حبة)',
              price: 54,
              category: 'معجنات',
              desc: 'تشكيلة جبن، زعتر، لبنة بالعسل، وسبانخ بعجينة هشة.',
              image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=500&q=80'
            }
          ]
        },
        {
          id: 'st_4',
          name: 'مشاوي الديرة البيتية',
          owner: 'أم راشد',
          category: 'مشاوي',
          city: 'الدمام - حي أحد',
          rating: 4.9,
          reviews: 410,
          deliveryTime: '25-40 دقيقة',
          deliveryFee: 0,
          isOpen: true,
          cover: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=900&q=80',
          avatarBg: 'from-red-500 to-orange-600',
          promo: 'توصيل مجاني',
          products: [
            {
              id: 'p_6',
              name: 'بوكس مشاوي مشكلة عائلي',
              price: 85,
              category: 'مشاوي',
              desc: 'أوصال لحم ودجاج وكباب متبل مع ثوم وحمص ومخللات وخبز ساخن.',
              image: 'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?auto=format&fit=crop&w=500&q=80'
            },
            {
              id: 'p_8',
              name: 'شيش طاووق مشوي على الفحم',
              price: 42,
              category: 'مشاوي',
              desc: 'أسياخ دجاج متبلة بالزبادي والبهارات الخاصة مع بطاطس مقلية.',
              image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=500&q=80'
            }
          ]
        }
      ],
      orders: [
        {
          id: 'ORD-1001',
          storeId: 'st_1',
          storeName: 'مطبخ أم فيصل',
          customerName: 'خالد العتيبي',
          customerPhone: '0551234567',
          address: 'الدمام - حي أحد، شارع الملك فهد',
          payment: 'دفع عند الاستلام',
          status: 'جاهز للاستلام',
          deliveryFee: 0,
          driverAssigned: false,
          items: [{ id: 'p_1', name: 'كبسة لحم حاشي بالزبيب', price: 68, qty: 1 }],
          total: 68,
          createdAt: '2026-12-25 18:10'
        }
      ],
      tickets: [
        {
          id: 'TCK-501',
          orderId: 'ORD-1001',
          subject: 'تأكيد موعد التوصيل',
          message: 'يرجى التواصل عند وصول المندوب إلى البوابة.',
          status: 'مفتوحة',
          reply: ''
        }
      ],
      cart: []
    };

    
