export const useSeo = (options: {
  title: string;
  description: string;
  image?: string;
  url?: string;
}) => {
  const config = useRuntimeConfig();
  const site = usePublicSite();
  const siteUrl = config.public.siteUrl;
  const fullUrl = options.url
    ? (options.url.startsWith("http") ? options.url : `${siteUrl}${options.url}`)
    : siteUrl;
  const imagePath = options.image ?? site.visuals.hero;
  const image = imagePath.startsWith("http") ? imagePath : `${siteUrl}${imagePath}`;

  useSeoMeta({
    title: options.title,
    description: options.description,
    ogSiteName: site.company.name,
    ogTitle: options.title,
    ogDescription: options.description,
    ogImage: image,
    ogUrl: fullUrl,
    ogType: "website",
    twitterCard: "summary_large_image",
    twitterTitle: options.title,
    twitterDescription: options.description,
    twitterImage: image,
  });
};
