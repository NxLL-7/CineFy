import { Helmet } from "react-helmet-async";

const SITE_NAME = "CineFy";
const DEFAULT_IMAGE = "/favicon.svg";

/**
 * Reusable SEO component to update page metadata via react-helmet-async.
 */
const SEO = ({
  title,
  description = "Discover trending movies, watch trailers, build your watchlist, and track everything you have seen in one place.",
  image = DEFAULT_IMAGE,
  url,
  type = "website",
}) => {
  const fullTitle = title
    ? `${title} | ${SITE_NAME}`
    : `${SITE_NAME} | Discover, Track & Explore Cinema`;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {url && <link rel="canonical" href={url} />}

      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      {image && <meta property="og:image" content={image} />}
      {url && <meta property="og:url" content={url} />}
      <meta property="og:site_name" content={SITE_NAME} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      {image && <meta name="twitter:image" content={image} />}
    </Helmet>
  );
};

export default SEO;
