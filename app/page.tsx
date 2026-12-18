import { Suspense } from "react";

import HomeSearchClient from "./HomeSearchClient";

const Home = () => (
  <Suspense fallback={null}>
    <HomeSearchClient />
  </Suspense>
);

export default Home;
