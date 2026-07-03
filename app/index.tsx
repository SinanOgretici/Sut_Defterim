import { Redirect } from "expo-router";
import { useAuth } from "../src/hooks/useAuth";
import { Loading } from "../src/components/ui/Loading";

export default function Index() {
  const { loading, session, profile } = useAuth();

  if (loading) {
    return <Loading message="Yükleniyor..." />;
  }

  if (!session) {
    return <Redirect href="/(auth)/login" />;
  }

  if (profile?.role === "admin") {
    return <Redirect href="/(admin)/dashboard" />;
  }

  if (profile?.role === "collector") {
    return <Redirect href="/(collector)/home" />;
  }

  return <Redirect href="/(member)/home" />;
}
