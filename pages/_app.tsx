import App, { AppContext, AppProps } from 'next/app';
import Head from 'next/head';
import { SWRConfig } from 'swr';
import { fetchJson } from '../lib/fetchJson';
import Providers from './ChakraProvider';
import '../styles/globals.css';

function MyApp({ Component, pageProps, router }: AppProps) {
  return (
    <>
      <Head>
        <title>OTA updates · item7go</title>
      </Head>
      {/* One cache for the whole session: a page seen before renders from it at once while it
          refreshes in the background. */}
      <SWRConfig value={{ fetcher: fetchJson, dedupingInterval: 5000 }}>
        <Providers>
          <Component key={router.asPath} {...pageProps} />
        </Providers>
      </SWRConfig>
    </>
  );
}

// Renders every page per request instead of at build time, so _document reads the
// runtime HOST for the absolute preview image URL (HOST is not set during docker build).
MyApp.getInitialProps = (context: AppContext) => App.getInitialProps(context);

export default MyApp;
