import React from "react"
import { TrendingUp, TrendingDown } from "lucide-react"

interface SalesData {
  date: string
  revenue: number
  orders: number
}

interface SalesChartProps {
  data: SalesData[]
  title?: string
}

const SalesChart: React.FC<SalesChartProps> = ({
  data,
  title = "销售趋势",
}) => {
  if (!data || data.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
        <p className="text-gray-500">暂无数据</p>
      </div>
    )
  }

  const maxRevenue = Math.max(...data.map((d) => d.revenue))
  const maxOrders = Math.max(...data.map((d) => d.orders))

  // 计算趋势
  const firstRevenue = data[0]?.revenue || 0
  const lastRevenue = data[data.length - 1]?.revenue || 0
  const trend =
    lastRevenue > firstRevenue
      ? "up"
      : lastRevenue < firstRevenue
      ? "down"
      : "stable"
  const trendPercentage =
    firstRevenue > 0 ? ((lastRevenue - firstRevenue) / firstRevenue) * 100 : 0

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        <div className="flex items-center space-x-2">
          {trend === "up" && (
            <>
              <TrendingUp className="h-4 w-4 text-green-500" />
              <span className="text-sm text-green-600">
                +{trendPercentage.toFixed(1)}%
              </span>
            </>
          )}
          {trend === "down" && (
            <>
              <TrendingDown className="h-4 w-4 text-red-500" />
              <span className="text-sm text-red-600">
                {trendPercentage.toFixed(1)}%
              </span>
            </>
          )}
          {trend === "stable" && (
            <span className="text-sm text-gray-500">持平</span>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {/* 收入图表 */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">收入</span>
            <span className="text-sm text-gray-500">
              ¥{maxRevenue.toLocaleString()}
            </span>
          </div>
          <div className="flex items-end space-x-1 h-20">
            {data.map((item, index) => {
              const height =
                maxRevenue > 0 ? (item.revenue / maxRevenue) * 100 : 0
              return (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <div
                    className="w-full bg-blue-500 rounded-t transition-all duration-300 hover:bg-blue-600"
                    style={{ height: `${height}%` }}
                    title={`${item.date}: ¥${item.revenue.toLocaleString()}`}
                  />
                  <span className="text-xs text-gray-500 mt-1">
                    {new Date(item.date).getDate()}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* 订单数图表 */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">订单数</span>
            <span className="text-sm text-gray-500">{maxOrders}</span>
          </div>
          <div className="flex items-end space-x-1 h-16">
            {data.map((item, index) => {
              const height = maxOrders > 0 ? (item.orders / maxOrders) * 100 : 0
              return (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <div
                    className="w-full bg-green-500 rounded-t transition-all duration-300 hover:bg-green-600"
                    style={{ height: `${height}%` }}
                    title={`${item.date}: ${item.orders} 订单`}
                  />
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* 图例 */}
      <div className="flex items-center justify-center space-x-6 mt-4 pt-4 border-t">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-blue-500 rounded"></div>
          <span className="text-sm text-gray-600">收入</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-green-500 rounded"></div>
          <span className="text-sm text-gray-600">订单数</span>
        </div>
      </div>
    </div>
  )
}

export default SalesChart
