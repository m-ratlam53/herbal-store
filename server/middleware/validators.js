import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email'),
    password: z.string().min(1, 'Password is required'),
  }),
});

export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email'),
  }),
});

export const updateProfileSchema = z.object({
  body: z.object({
    name:   z.string().min(2).optional(),
    phone:  z.string().optional(),
    avatar: z.string().optional(),
    email:  z.string().email('Invalid email').optional(),
  }),
});

export const resetPasswordSchema = z.object({
  body: z
    .object({
      newPassword: z.string().min(6, 'Password must be at least 6 characters').optional(),
      password:    z.string().min(6, 'Password must be at least 6 characters').optional(),
    })
    .refine(
      (data) => !!(data.newPassword || data.password),
      { message: 'Password must be at least 6 characters' }
    ),
});

const variantSchema = z.object({
  weight: z.string().min(1, 'Variant size is required'),
  price: z.coerce.number().positive('Variant price must be positive'),
  stock: z.coerce.number().int().min(0, 'Variant stock cannot be negative'),
});

export const createProductSchema = z.object({
  body: z.object({
    name: z.string().min(3, 'Product name must be at least 3 characters'),
    description: z.string().min(10, 'Description must be at least 10 characters'),
    shortDescription: z.string().optional(),
    categories: z.array(z.string().min(1)).min(1, 'At least one category is required'),
    price: z.coerce.number().positive('Price must be positive'),
    mrp: z.coerce.number().positive('MRP must be positive'),
    discount: z.coerce.number().min(0).max(100).optional(),
    stock: z.coerce.number().int().min(0, 'Stock cannot be negative').optional(),
    variants: z.array(variantSchema).optional(),
    ingredients: z.array(z.string()).optional(),
    benefits: z.array(z.string()).optional(),
    howToUse: z.string().optional(),
    tags: z.array(z.string()).optional(),
    isFeatured: z.boolean().optional(),
    isBestseller: z.boolean().optional(),
    status: z.enum(['active', 'draft']).optional(),
    seo: z.object({
      metaTitle: z.string().optional(),
      metaDescription: z.string().optional(),
      keywords: z.array(z.string()).optional(),
    }).optional(),
  }),
});

export const updateProductSchema = z.object({
  body: z.object({
    name: z.string().min(3, 'Product name must be at least 3 characters').optional(),
    description: z.string().min(10, 'Description must be at least 10 characters').optional(),
    shortDescription: z.string().optional(),
    categories: z.array(z.string().min(1)).min(1, 'At least one category is required').optional(),
    price: z.coerce.number().positive('Price must be positive').optional(),
    mrp: z.coerce.number().positive('MRP must be positive').optional(),
    discount: z.coerce.number().min(0).max(100).optional(),
    stock: z.coerce.number().int().min(0, 'Stock cannot be negative').optional(),
    variants: z.array(variantSchema).optional(),
    ingredients: z.array(z.string()).optional(),
    benefits: z.array(z.string()).optional(),
    howToUse: z.string().optional(),
    tags: z.array(z.string()).optional(),
    isFeatured: z.boolean().optional(),
    isBestseller: z.boolean().optional(),
    status: z.enum(['active', 'draft']).optional(),
    seo: z.object({
      metaTitle: z.string().optional(),
      metaDescription: z.string().optional(),
      keywords: z.array(z.string()).optional(),
    }).optional(),
  }),
});

export const createOrderSchema = z.object({
  body: z.object({
    orderItems: z.array(
      z.object({
        product: z.string().min(1, 'Product ID required'),
        quantity: z.coerce.number().int().positive('Quantity must be positive'),
        variant: z.string().optional(),
        price: z.coerce.number().optional(),
      })
    ).min(1, 'At least one item required'),
    shippingAddress: z.object({
      fullName: z.string().min(2, 'Full name required'),
      phone: z.string().regex(/^\d{10}$/, 'Invalid phone number'),
      line1: z.string().min(5, 'Address required'),
      city: z.string().min(2, 'City required'),
      state: z.string().min(2, 'State required'),
      pincode: z.string().regex(/^\d{6}$/, 'Invalid pincode'),
    }),
    paymentMethod: z.enum(['cod', 'razorpay']),
    couponCode: z.string().optional(),
    deliveryCharge: z.coerce.number().optional(),
    idempotencyKey: z.string().min(10).max(100).optional(),
  }),
});

export const updateOrderStatusSchema = z.object({
  body: z.object({
    orderStatus: z.enum(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']),
  }),
});

export const addTrackingSchema = z.object({
  body: z.object({
    trackingNumber: z.string().min(1, 'Tracking number required'),
  }),
});

export const createReviewSchema = z.object({
  body: z.object({
    productId: z.string().optional(),
    rating: z.coerce.number().int().min(1).max(5, 'Rating must be between 1-5'),
    comment: z.string().min(5, 'Comment must be at least 5 characters').max(500),
  }),
});

export const createCouponSchema = z.object({
  body: z.object({
    code: z.string().min(3, 'Code must be at least 3 characters').toUpperCase(),
    discountType: z.enum(['percentage', 'fixed']),
    discountValue: z.coerce.number().positive('Discount value must be positive'),
    usageLimit: z.coerce.number().int().positive().optional(),
    expiresAt: z.string().datetime().optional(),
    minOrderAmount: z.coerce.number().nonnegative().optional(),
    maxDiscount: z.coerce.number().nonnegative().optional(),
  }),
});

export const updateCouponSchema = z.object({
  body: z.object({
    code: z.string().min(3, 'Code must be at least 3 characters').toUpperCase().optional(),
    discountType: z.enum(['percentage', 'fixed']).optional(),
    discountValue: z.coerce.number().positive('Discount value must be positive').optional(),
    usageLimit: z.coerce.number().int().positive().optional(),
    expiresAt: z.string().datetime().optional(),
    minOrderAmount: z.coerce.number().nonnegative().optional(),
    maxDiscount: z.coerce.number().nonnegative().optional(),
    isActive: z.boolean().optional(),
  }),
});

export const createBlogSchema = z.object({
  body: z.object({
    title: z.string().min(5, 'Title must be at least 5 characters'),
    content: z.string().min(50, 'Content must be at least 50 characters'),
    author: z.string().min(2, 'Author name required'),
    tags: z.array(z.string()).optional(),
    published: z.boolean().optional(),
  }),
});

export const subscribeNewsletterSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email'),
  }),
});

export const createContactSchema = z.object({
  body: z.object({
    name:    z.string().min(2, 'Name too short').max(100, 'Name too long'),
    email:   z.string().email('Invalid email'),
    phone:   z.string().max(20).optional(),
    subject: z.string().min(3, 'Subject too short').max(200, 'Subject too long'),
    message: z.string().min(10, 'Message too short').max(2000, 'Message too long (max 2000 chars)'),
  }),
});

export const updateBlogSchema = z.object({
  body: z.object({
    title:     z.string().min(5).optional(),
    content:   z.string().min(50).optional(),
    author:    z.string().min(2).optional(),
    tags:      z.array(z.string()).optional(),
    published: z.boolean().optional(),
  }),
});

export const updateSettingsSchema = z.object({
  body: z.object({
    storeName:              z.string().min(2).optional(),
    storeEmail:             z.string().email().optional(),
    storePhone:             z.string().optional(),
    whatsappNumber:         z.string().optional(),
    freeShippingThreshold:  z.coerce.number().nonnegative().optional(),
    codEnabled:             z.boolean().optional(),
    standardShippingCharge: z.coerce.number().nonnegative().optional(),
    expressShippingCharge:  z.coerce.number().nonnegative().optional(),
    instagramHandle:        z.string().optional(),
    fssaiNumber:            z.string().optional(),
    gstNumber:              z.string().optional(),
    branding: z.object({
      primaryColor: z.string().optional(),
      logo: z.object({
        url:       z.string().optional(),
        public_id: z.string().optional(),
      }).optional(),
    }).optional(),
  }),
});

const footerLinkSchema = z.object({
  name: z.string().optional(),
  to: z.string().optional(),
});

export const updateSiteContentSchema = z.object({
  body: z.object({
    announcementBar: z.object({
      messages: z.array(z.string()).optional(),
      isActive: z.boolean().optional(),
    }).optional(),
    heroBanner: z.object({
      headline: z.string().optional(),
      subheadline: z.string().optional(),
      ctaPrimaryText: z.string().optional(),
      ctaPrimaryLink: z.string().optional(),
      ctaSecondaryText: z.string().optional(),
      ctaSecondaryLink: z.string().optional(),
      backgroundImage: z.string().optional(),
    }).optional(),
    sections: z.object({
      showCategories: z.boolean().optional(),
      showBestsellers: z.boolean().optional(),
      showBrandStory: z.boolean().optional(),
      showTestimonials: z.boolean().optional(),
      headings: z.object({
        categories: z.string().optional(),
        bestsellers: z.string().optional(),
        brandStory: z.string().optional(),
        testimonials: z.string().optional(),
      }).optional(),
      layout: z.object({
        bestsellersMaxItems: z.coerce.number().optional(),
        bestsellersPerRow: z.coerce.number().optional(),
      }).optional(),
    }).optional(),
    testimonials: z.array(z.object({
      name: z.string().optional(),
      city: z.string().optional(),
      review: z.string().optional(),
      rating: z.coerce.number().optional(),
    })).optional(),
    whyChooseUs: z.array(z.object({
      title: z.string().optional(),
      description: z.string().optional(),
      icon: z.string().optional(),
    })).optional(),
    certifications: z.array(z.string()).optional(),
    brandStory: z.object({
      body: z.string().optional(),
      image: z.string().optional(),
      usps: z.array(z.object({
        title: z.string().optional(),
        description: z.string().optional(),
      })).optional(),
    }).optional(),
    comingSoonProducts: z.array(z.object({
      name: z.string().optional(),
      category: z.string().optional(),
      eta: z.string().optional(),
    })).optional(),
    footer: z.object({
      tagline: z.string().optional(),
      exploreLinks: z.array(footerLinkSchema).optional(),
      trustItems: z.array(z.string()).optional(),
      copyrightText: z.string().optional(),
      madeInText: z.string().optional(),
    }).optional(),
  }),
});

export const updateAboutContentSchema = z.object({
  body: z.object({
    hero: z.object({
      headline: z.string().optional(),
      subheadline: z.string().optional(),
    }).optional(),
    origin: z.object({
      headline: z.string().optional(),
      body: z.string().optional(),
    }).optional(),
    sourcing: z.object({
      headline: z.string().optional(),
      body: z.string().optional(),
      regions: z.array(z.object({
        botanical: z.string().optional(),
        region: z.string().optional(),
        note: z.string().optional(),
      })).optional(),
    }).optional(),
    craftsmanship: z.object({
      headline: z.string().optional(),
      body: z.string().optional(),
      certifications: z.array(z.string()).optional(),
    }).optional(),
    values: z.array(z.object({
      title: z.string().optional(),
      description: z.string().optional(),
    })).optional(),
  }),
});

export const updateSearchSettingsSchema = z.object({
  body: z.object({
    popularSearches: z.array(z.object({
      term: z.string().min(1, 'Term is required'),
      order: z.coerce.number().optional(),
    })).optional(),
    trendingSearches: z.array(z.object({
      term: z.string().min(1, 'Term is required'),
      order: z.coerce.number().optional(),
    })).optional(),
    synonyms: z.array(z.object({
      term: z.string().min(1, 'Term is required'),
      synonyms: z.array(z.string()).optional(),
    })).optional(),
    redirects: z.array(z.object({
      query: z.string().min(1, 'Query is required'),
      redirectUrl: z.string().min(1, 'Redirect URL is required'),
    })).optional(),
  }),
});

export const validate = (schema) => (req, res, next) => {
  try {
    const validated = schema.parse({
      body: req.body,
      params: req.params,
      query: req.query,
    });
    req.validated = validated;
    next();
  } catch (error) {
    if (error instanceof z.ZodError) {
      const messages = error.issues ? error.issues.map((err) => `${err.path.join('.')}: ${err.message}`) : [error.message];
      return res.status(400).json({ message: 'Validation error', errors: messages });
    }
    next(error);
  }
};
