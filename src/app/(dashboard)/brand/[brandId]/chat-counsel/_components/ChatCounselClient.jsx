'use client'

import React from 'react'
import dynamic from 'next/dynamic'
import { Box } from '@mui/material'

const ReactApexChart = dynamic(() => import('react-apexcharts'), { ssr: false })

const ApexChart = () => {
  const [state] = React.useState({
    series: [76, 67],
    options: {
      chart: {
        height: 390,
        type: 'radialBar'
      },
      plotOptions: {
        radialBar: {
          offsetY: 0,
          startAngle: 0,
          endAngle: 270,
          hollow: {
            margin: 5,
            size: '30%',
            background: 'transparent',
            image: undefined
          },
          dataLabels: {
            name: {
              show: false
            },
            value: {
              show: true,
              fontSize: '16px'
            },
            total: {
              show: true,
              label: '합계'
            }
          },
          barLabels: {
            enabled: true,
            useSeriesColors: true,
            offsetX: -8,
            fontSize: '16px',
            formatter: function (seriesName, opts) {
              return seriesName + ':  ' + opts.w.globals.series[opts.seriesIndex]
            }
          }
        }
      },
      colors: ['#1ab7ea', '#0084ff'],
      labels: ['Vimeo', 'Messenger'],
      responsive: [
        {
          breakpoint: 480,
          options: {
            legend: {
              show: false
            }
          }
        }
      ]
    }
  })

  return (
    <div>
      <div id='chart'>
        <ReactApexChart options={state.options} series={state.series} type='radialBar' height={390} />
      </div>
      <div id='html-dist'></div>
    </div>
  )
}

export default function ChatCounselClient() {
  return (
    <Box>
      <div>채팅 상담 관리 페이지</div>
      <ApexChart />
    </Box>
  )
}

