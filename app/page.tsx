import { feedMock } from "@/app/_data_mock";
import { HomeFeed } from "@/components/home/HomeFeed";

export default function Home() {
  return <HomeFeed feed={feedMock} />;
}
