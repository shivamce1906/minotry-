This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## API setup

The Express API uses MongoDB and runs at `http://localhost:5000/api/v1`. To enable
product image uploads, copy `api/.env.example` to `api/.env` and set
`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` from
your Cloudinary account. All three values are required together; the API can run
without them, but image upload requests will return a configuration error.

The API exposes public product/category reads, admin-only product/category
management and image upload, authenticated persistent cart and wishlist routes,
and an admin-only inventory dashboard summary. Sign-up uses the existing staff
role; an admin must assign the admin role before accessing management routes.

Main routes (under `/api/v1`):

- `GET /products` (search, category, tag, page, and limit filters), `GET /products/:sku`
- `GET /products/categories`; admin `POST /products/categories` and
  `PATCH /products/categories/:id`
- Admin `POST /products/images` (multipart field `image`) returns a Cloudinary
  URL and `publicId`; include the URL in `imageSrc`/`gallery` and the ID in
  `imagePublicIds` when creating or updating a product
- Admin `POST /products`, `PATCH /products/:id`, `DELETE /products/:id`
- Authenticated `GET /cart`, `POST /cart`, `PATCH /cart/:productId`,
  `DELETE /cart/:productId`, and `DELETE /cart`
- Authenticated saved products continue to use `/users/me/wishlist`;
  admin dashboard metrics are at `GET /admin/dashboard`

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
