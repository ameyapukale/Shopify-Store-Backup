import { authenticate } from "../shopify.server";
import {
  Page,
  Layout,
  Text,
  Card,
  Button,
  BlockStack,
  InlineStack,
  Box,
} from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";
import {useNavigate} from "@remix-run/react";

export const loader = async ({ request }) => {
  await authenticate.admin(request);
  return null;
};

export default function App() {
  const navigate = useNavigate();
  return (
    <Page>
      <TitleBar title="ToyChest Weha - Data Management" />
      <BlockStack gap="500">
        <Layout>
          <Layout.Section>
            <Card padding="500">
              <BlockStack gap="500">
                <Box paddingBlockEnd="300">
                  <Text as="h2" variant="headingXl" alignment="center">ToyChest Weha - Data Management</Text>
                  <Text as="p" variant="bodyMd" alignment="center" tone="subdued">
                    Choose from the available data management tools below
                  </Text>
                </Box>
                
                {/* Navigation Cards */}
                <Box paddingBlockStart="400">
                  <InlineStack gap="400" blockAlign="stretch" align="center">
                    <Box width="32%">
                      <Card background="bg-surface" padding="500">
                        <BlockStack gap="400">
                          <BlockStack gap="200">
                            <Text as="h3" variant="headingLg" fontWeight="semibold">Matrixify Excel Generator</Text>
                            <Text as="p" variant="bodyMd" tone="subdued">
                              Generate Matrixify-compatible Excel files from vendor CSV and retail price data
                            </Text>
                          </BlockStack>
                          <Button 
                            onClick={() => navigate('/app/matrixify-generator')}
                            variant="primary"
                            fullWidth
                            size="large"
                          >
                            Generate Excel Files
                          </Button>
                        </BlockStack>
                      </Card>
                    </Box>
                    
                    <Box width="32%">
                      <Card background="bg-surface" padding="500">
                        <BlockStack gap="400">
                          <BlockStack gap="200">
                            <Text as="h3" variant="headingLg" fontWeight="semibold">Store Backup</Text>
                            <Text as="p" variant="bodyMd" tone="subdued">
                              Backup all store data including products, orders, customers, and metaobjects
                            </Text>
                          </BlockStack>
                          <Button 
                            onClick={() => navigate('/app/backups')}
                            variant="secondary"
                            fullWidth
                            size="large"
                          >
                            Backup Data
                          </Button>
                        </BlockStack>
                      </Card>
                    </Box>
                  </InlineStack>
                </Box>
              
              </BlockStack>
            </Card>
          </Layout.Section>
        </Layout>
      </BlockStack>
    </Page>
  );
}