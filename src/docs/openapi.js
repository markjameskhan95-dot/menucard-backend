// OpenAPI 3.0 specification for the MenuCard REST API.
// Served at /api/docs via swagger-ui-express (see src/app.js).

export const openapiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'MenuCard API',
    version: '0.1.0',
    description:
      'Multi-tenant SaaS API powering admin management, business-owner portals, and public storefronts.',
    contact: { name: 'MenuCard', email: 'admin@menucard.app' },
  },
  servers: [
    { url: 'http://localhost:4000/api/v1', description: 'Local dev' },
    { url: '/api/v1', description: 'Same-origin' },
  ],
  tags: [
    { name: 'Auth', description: 'Registration, login, session cookies' },
    { name: 'Admin', description: 'SUPER_ADMIN operations (businesses, users)' },
    { name: 'Store', description: "Business owner's own store settings" },
    { name: 'Categories', description: 'Category CRUD (BUSINESS_OWNER)' },
    { name: 'Products', description: 'Product CRUD (BUSINESS_OWNER)' },
    { name: 'Orders', description: 'Incoming orders (BUSINESS_OWNER)' },
    { name: 'Uploads', description: 'Cloudinary image uploads' },
    { name: 'Analytics', description: 'Business owner analytics' },
    { name: 'Public', description: 'Unauthenticated storefront endpoints' },
  ],
  components: {
    securitySchemes: {
      cookieAuth: {
        type: 'apiKey',
        in: 'cookie',
        name: 'access_token',
        description:
          'HTTP-only JWT access token set on login. Requests must include credentials (cookies).',
      },
    },
    schemas: {
      Error: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          error: {
            type: 'object',
            properties: {
              message: { type: 'string' },
              code: { type: 'string' },
              details: {},
            },
          },
        },
      },
      Success: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          data: {},
        },
      },
      User: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          name: { type: 'string' },
          email: { type: 'string', format: 'email' },
          phone: { type: 'string' },
          role: { type: 'string', enum: ['SUPER_ADMIN', 'BUSINESS_OWNER'] },
          isActive: { type: 'boolean' },
          mustChangePassword: { type: 'boolean' },
          lastLoginAt: { type: 'string', format: 'date-time' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      Business: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          ownerUserId: { type: 'string' },
          planId: { type: 'string' },
          name: { type: 'string' },
          email: { type: 'string', format: 'email' },
          phone: { type: 'string' },
          whatsappNumber: { type: 'string' },
          status: { type: 'string', enum: ['pending', 'active', 'suspended'] },
          approvedAt: { type: 'string', format: 'date-time' },
        },
      },
      Store: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          businessId: { type: 'string' },
          slug: { type: 'string' },
          name: { type: 'string' },
          description: { type: 'string' },
          logoUrl: { type: 'string' },
          bannerUrl: { type: 'string' },
          currency: { type: 'string', example: 'PKR' },
          locale: { type: 'string', example: 'en-PK' },
          category: {
            type: 'string',
            enum: ['retail', 'restaurant', 'service', 'other'],
          },
          contact: {
            type: 'object',
            properties: {
              phone: { type: 'string' },
              whatsapp: { type: 'string' },
              email: { type: 'string' },
              address: { type: 'string' },
            },
          },
          social: {
            type: 'object',
            properties: {
              instagram: { type: 'string' },
              facebook: { type: 'string' },
              website: { type: 'string' },
            },
          },
          theme: {
            type: 'object',
            properties: {
              primaryColor: { type: 'string' },
              accentColor: { type: 'string' },
            },
          },
          settings: {
            type: 'object',
            properties: {
              showStock: { type: 'boolean' },
              acceptOrders: { type: 'boolean' },
              orderMessageTemplate: { type: 'string' },
            },
          },
          isPublished: { type: 'boolean' },
        },
      },
      Category: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          storeId: { type: 'string' },
          name: { type: 'string' },
          slug: { type: 'string' },
          imageUrl: { type: 'string' },
          sortOrder: { type: 'integer' },
          parentId: { type: 'string', nullable: true },
          isVisible: { type: 'boolean' },
        },
      },
      ProductImage: {
        type: 'object',
        properties: {
          url: { type: 'string' },
          alt: { type: 'string' },
          sortOrder: { type: 'integer' },
        },
      },
      Variant: {
        type: 'object',
        properties: {
          name: { type: 'string', example: 'Size' },
          options: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                label: { type: 'string', example: 'Large' },
                priceDelta: { type: 'number', example: 200 },
              },
            },
          },
        },
      },
      Product: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          storeId: { type: 'string' },
          categoryIds: { type: 'array', items: { type: 'string' } },
          type: { type: 'string', enum: ['physical', 'digital', 'service', 'food'] },
          name: { type: 'string' },
          slug: { type: 'string' },
          description: { type: 'string' },
          shortDescription: { type: 'string' },
          images: { type: 'array', items: { $ref: '#/components/schemas/ProductImage' } },
          price: { type: 'number' },
          compareAtPrice: { type: 'number' },
          currency: { type: 'string' },
          sku: { type: 'string' },
          trackStock: { type: 'boolean' },
          stock: { type: 'integer' },
          isVisible: { type: 'boolean' },
          isFeatured: { type: 'boolean' },
          tags: { type: 'array', items: { type: 'string' } },
          variants: { type: 'array', items: { $ref: '#/components/schemas/Variant' } },
        },
      },
      OrderItem: {
        type: 'object',
        properties: {
          productId: { type: 'string' },
          name: { type: 'string' },
          price: { type: 'number' },
          qty: { type: 'integer', minimum: 1 },
          image: { type: 'string' },
          attributes: { type: 'object', additionalProperties: true },
        },
      },
      Order: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          storeId: { type: 'string' },
          businessId: { type: 'string' },
          orderNumber: { type: 'string' },
          customer: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              phone: { type: 'string' },
              note: { type: 'string' },
            },
          },
          items: { type: 'array', items: { $ref: '#/components/schemas/OrderItem' } },
          subtotal: { type: 'number' },
          total: { type: 'number' },
          currency: { type: 'string' },
          status: { type: 'string', enum: ['new', 'seen', 'done', 'cancelled'] },
          adminNotes: { type: 'string' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
    },
  },
  security: [{ cookieAuth: [] }],
  paths: {
    '/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a new business owner',
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password', 'businessName'],
                properties: {
                  name: { type: 'string' },
                  email: { type: 'string', format: 'email' },
                  phone: { type: 'string' },
                  password: { type: 'string', minLength: 8 },
                  businessName: { type: 'string' },
                  whatsappNumber: { type: 'string' },
                  storeSlug: { type: 'string' },
                  storeCategory: {
                    type: 'string',
                    enum: ['retail', 'restaurant', 'service', 'other'],
                  },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Business created in pending state; awaits admin approval',
            content: {
              'application/json': {
                schema: {
                  allOf: [
                    { $ref: '#/components/schemas/Success' },
                    {
                      type: 'object',
                      properties: {
                        data: {
                          type: 'object',
                          properties: {
                            user: { $ref: '#/components/schemas/User' },
                            business: { $ref: '#/components/schemas/Business' },
                          },
                        },
                      },
                    },
                  ],
                },
              },
            },
          },
          400: { $ref: '#/components/responses/ValidationError' },
          409: { description: 'Email already registered' },
        },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Log in with email + password; sets access_token and refresh_token cookies',
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Logged in',
            headers: {
              'Set-Cookie': {
                schema: { type: 'string' },
                description: 'access_token=...; refresh_token=...; HttpOnly',
              },
            },
            content: {
              'application/json': {
                schema: {
                  allOf: [
                    { $ref: '#/components/schemas/Success' },
                    {
                      type: 'object',
                      properties: {
                        data: {
                          type: 'object',
                          properties: {
                            user: { $ref: '#/components/schemas/User' },
                            mustChangePassword: { type: 'boolean' },
                          },
                        },
                      },
                    },
                  ],
                },
              },
            },
          },
          401: { description: 'Invalid credentials' },
        },
      },
    },
    '/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Clear auth cookies and revoke refresh session',
        responses: { 200: { description: 'Logged out' } },
      },
    },
    '/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Current user + business context',
        responses: {
          200: {
            description: 'Current session',
            content: {
              'application/json': {
                schema: {
                  allOf: [
                    { $ref: '#/components/schemas/Success' },
                    {
                      type: 'object',
                      properties: {
                        data: {
                          type: 'object',
                          properties: {
                            user: { $ref: '#/components/schemas/User' },
                            business: { $ref: '#/components/schemas/Business' },
                            store: { $ref: '#/components/schemas/Store' },
                          },
                        },
                      },
                    },
                  ],
                },
              },
            },
          },
          401: { description: 'Not authenticated' },
        },
      },
    },
    '/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: 'Rotate refresh token; re-issue access cookie',
        security: [],
        responses: {
          200: { description: 'New access/refresh cookies set' },
          401: { description: 'Refresh cookie missing or invalid' },
        },
      },
    },
    '/auth/change-password': {
      patch: {
        tags: ['Auth'],
        summary: 'Change own password (required on first login for seeded admin)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['currentPassword', 'newPassword'],
                properties: {
                  currentPassword: { type: 'string' },
                  newPassword: { type: 'string', minLength: 8 },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Password changed; mustChangePassword cleared' },
          400: { $ref: '#/components/responses/ValidationError' },
          401: { description: 'Current password incorrect or not authenticated' },
        },
      },
    },

    '/admin/businesses': {
      get: {
        tags: ['Admin'],
        summary: 'List all businesses (filter by status, search, paginate)',
        parameters: [
          { name: 'status', in: 'query', schema: { type: 'string', enum: ['pending', 'active', 'suspended'] } },
          { name: 'q', in: 'query', schema: { type: 'string' } },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'pageSize', in: 'query', schema: { type: 'integer', default: 20 } },
        ],
        responses: { 200: { description: 'Paginated list of businesses' } },
      },
      post: {
        tags: ['Admin'],
        summary: 'Admin creates a business + owner user in one call',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['ownerName', 'ownerEmail', 'ownerPassword', 'businessName', 'storeSlug'],
                properties: {
                  ownerName: { type: 'string' },
                  ownerEmail: { type: 'string', format: 'email' },
                  ownerPassword: { type: 'string', minLength: 8 },
                  businessName: { type: 'string' },
                  storeSlug: { type: 'string' },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Business + owner created' } },
      },
    },
    '/admin/businesses/{id}': {
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      get: { tags: ['Admin'], summary: 'Get business by id', responses: { 200: { description: 'OK' } } },
      delete: {
        tags: ['Admin'],
        summary: 'Soft-delete business',
        responses: { 200: { description: 'Deleted' } },
      },
    },
    '/admin/businesses/{id}/approve': {
      patch: {
        tags: ['Admin'],
        summary: 'Approve pending business → status becomes active',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Approved' } },
      },
    },
    '/admin/businesses/{id}/suspend': {
      patch: {
        tags: ['Admin'],
        summary: 'Suspend active business',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Suspended' } },
      },
    },
    '/admin/users': {
      get: { tags: ['Admin'], summary: 'List admin users', responses: { 200: { description: 'OK' } } },
      post: {
        tags: ['Admin'],
        summary: 'Create a new SUPER_ADMIN user',
        responses: { 201: { description: 'Created' } },
      },
    },
    '/admin/users/{id}': {
      delete: {
        tags: ['Admin'],
        summary: 'Soft-delete admin user',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Deleted' } },
      },
    },

    '/store': {
      get: {
        tags: ['Store'],
        summary: "Get the caller's own store",
        responses: { 200: { description: 'OK' } },
      },
      patch: {
        tags: ['Store'],
        summary: 'Update own store fields (name, slug, theme, contact, etc.)',
        responses: { 200: { description: 'Updated' } },
      },
    },
    '/store/publish': {
      patch: {
        tags: ['Store'],
        summary: 'Toggle isPublished on own store',
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: { isPublished: { type: 'boolean' } },
              },
            },
          },
        },
        responses: { 200: { description: 'Toggled' } },
      },
    },

    '/categories': {
      get: { tags: ['Categories'], summary: 'List own categories', responses: { 200: { description: 'OK' } } },
      post: { tags: ['Categories'], summary: 'Create category', responses: { 201: { description: 'Created' } } },
    },
    '/categories/{id}': {
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      patch: { tags: ['Categories'], summary: 'Update category', responses: { 200: { description: 'OK' } } },
      delete: { tags: ['Categories'], summary: 'Soft-delete category', responses: { 200: { description: 'OK' } } },
    },
    '/categories/sort': {
      patch: {
        tags: ['Categories'],
        summary: 'Batch reorder categories',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['items'],
                properties: {
                  items: {
                    type: 'array',
                    items: {
                      type: 'object',
                      required: ['id', 'sortOrder'],
                      properties: {
                        id: { type: 'string' },
                        sortOrder: { type: 'integer' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Reordered' } },
      },
    },

    '/products': {
      get: {
        tags: ['Products'],
        summary: 'List own products',
        parameters: [
          { name: 'categoryId', in: 'query', schema: { type: 'string' } },
          { name: 'q', in: 'query', schema: { type: 'string' } },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'pageSize', in: 'query', schema: { type: 'integer', default: 20 } },
        ],
        responses: { 200: { description: 'Paginated list' } },
      },
      post: {
        tags: ['Products'],
        summary: 'Create product',
        responses: { 201: { description: 'Created' } },
      },
    },
    '/products/{id}': {
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      get: { tags: ['Products'], summary: 'Get product', responses: { 200: { description: 'OK' } } },
      patch: { tags: ['Products'], summary: 'Update product', responses: { 200: { description: 'OK' } } },
      delete: { tags: ['Products'], summary: 'Soft-delete product', responses: { 200: { description: 'OK' } } },
    },
    '/products/{id}/toggle': {
      patch: {
        tags: ['Products'],
        summary: 'Toggle isVisible',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Toggled' } },
      },
    },
    '/products/{id}/featured': {
      patch: {
        tags: ['Products'],
        summary: 'Toggle isFeatured',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Toggled' } },
      },
    },

    '/orders': {
      get: {
        tags: ['Orders'],
        summary: 'List incoming orders',
        parameters: [
          { name: 'status', in: 'query', schema: { type: 'string', enum: ['new', 'seen', 'done', 'cancelled'] } },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'pageSize', in: 'query', schema: { type: 'integer', default: 20 } },
        ],
        responses: { 200: { description: 'OK' } },
      },
    },
    '/orders/{id}': {
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      get: { tags: ['Orders'], summary: 'Get order', responses: { 200: { description: 'OK' } } },
      delete: { tags: ['Orders'], summary: 'Soft-delete order', responses: { 200: { description: 'OK' } } },
    },
    '/orders/{id}/status': {
      patch: {
        tags: ['Orders'],
        summary: 'Update order status (new → seen → done / cancelled)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['status'],
                properties: {
                  status: { type: 'string', enum: ['new', 'seen', 'done', 'cancelled'] },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Updated' } },
      },
    },
    '/orders/{id}/notes': {
      patch: {
        tags: ['Orders'],
        summary: 'Attach admin notes to an order',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Updated' } },
      },
    },

    '/uploads/image': {
      post: {
        tags: ['Uploads'],
        summary: 'Upload a single image to Cloudinary (multipart/form-data)',
        requestBody: {
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['file'],
                properties: {
                  file: { type: 'string', format: 'binary' },
                  folder: { type: 'string', example: 'products' },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Uploaded',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    data: {
                      type: 'object',
                      properties: {
                        url: { type: 'string' },
                        publicId: { type: 'string' },
                      },
                    },
                  },
                },
              },
            },
          },
          400: { description: 'No file provided' },
        },
      },
    },

    '/analytics/dashboard': {
      get: {
        tags: ['Analytics'],
        summary: 'KPIs: visits, orders, revenue over the last 30 days',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/analytics/visits': {
      get: {
        tags: ['Analytics'],
        summary: 'Daily visits time-series',
        responses: { 200: { description: 'OK' } },
      },
    },

    '/public/store/{slug}': {
      get: {
        tags: ['Public'],
        summary: 'Public store page (store + visible categories + visible products)',
        security: [],
        parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: {
            description: 'OK',
            content: {
              'application/json': {
                schema: {
                  allOf: [
                    { $ref: '#/components/schemas/Success' },
                    {
                      type: 'object',
                      properties: {
                        data: {
                          type: 'object',
                          properties: {
                            store: { $ref: '#/components/schemas/Store' },
                            categories: {
                              type: 'array',
                              items: { $ref: '#/components/schemas/Category' },
                            },
                            products: {
                              type: 'array',
                              items: { $ref: '#/components/schemas/Product' },
                            },
                          },
                        },
                      },
                    },
                  ],
                },
              },
            },
          },
          404: { description: 'Store not found or unpublished' },
        },
      },
    },
    '/public/store/{slug}/qr': {
      get: {
        tags: ['Public'],
        summary: 'Generate a QR code PNG for the public storefront URL',
        security: [],
        parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: {
            description: 'QR PNG',
            content: { 'image/png': { schema: { type: 'string', format: 'binary' } } },
          },
        },
      },
    },
    '/public/slugs': {
      get: {
        tags: ['Public'],
        summary: 'All published store slugs (used by Next.js sitemap / generateStaticParams)',
        security: [],
        responses: { 200: { description: 'OK' } },
      },
    },
    '/public/orders': {
      post: {
        tags: ['Public'],
        summary: 'Customer submits an order (no auth — store must have acceptOrders=true)',
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['storeSlug', 'customer', 'items'],
                properties: {
                  storeSlug: { type: 'string' },
                  customer: {
                    type: 'object',
                    required: ['name', 'phone'],
                    properties: {
                      name: { type: 'string' },
                      phone: { type: 'string' },
                      note: { type: 'string' },
                    },
                  },
                  items: {
                    type: 'array',
                    items: {
                      type: 'object',
                      required: ['productId', 'qty'],
                      properties: {
                        productId: { type: 'string' },
                        qty: { type: 'integer', minimum: 1 },
                        attributes: { type: 'object', additionalProperties: true },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Order created; returns the orderNumber + WhatsApp deep link',
            content: {
              'application/json': {
                schema: {
                  allOf: [
                    { $ref: '#/components/schemas/Success' },
                    {
                      type: 'object',
                      properties: {
                        data: {
                          type: 'object',
                          properties: {
                            order: { $ref: '#/components/schemas/Order' },
                            whatsappUrl: { type: 'string' },
                          },
                        },
                      },
                    },
                  ],
                },
              },
            },
          },
          400: { $ref: '#/components/responses/ValidationError' },
          404: { description: 'Store not found or not accepting orders' },
        },
      },
    },
    '/public/visits/{storeId}': {
      post: {
        tags: ['Public'],
        summary: 'Log a store visit (called from storefront on page load)',
        security: [],
        parameters: [{ name: 'storeId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Logged' } },
      },
    },
  },
};

openapiSpec.components.responses = {
  ValidationError: {
    description: 'Request body failed validation',
    content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
  },
};
