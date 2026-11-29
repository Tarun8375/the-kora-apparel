import{requireAdmin}from"@/server/auth/guards";import{SizeChartEditor}from"./size-chart-editor";export default async function Page(){await requireAdmin();return <SizeChartEditor/>}
