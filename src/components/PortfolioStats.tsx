
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend
} from 'recharts';

const PortfolioStats = ({ purchasedCredits }) => {
  const creditsByCategory = purchasedCredits.reduce((acc, credit) => {
    const category = credit.category;
    if (!acc[category]) {
      acc[category] = {
        name: category,
        value: 0,
        credits: []
      };
    }
    acc[category].value += credit.quantity;
    acc[category].credits.push(credit);
    return acc;
  }, {});

  const pieData = Object.values(creditsByCategory);
  
  const monthlyData = [
    { name: 'Jan', offset: 0 },
    { name: 'Feb', offset: 0 },
    { name: 'Mar', offset: 0 },
    { name: 'Apr', offset: 0 },
    { name: 'May', offset: 14 },
    { name: 'Jun', offset: 25 },
    { name: 'Jul', offset: 30 },
    { name: 'Aug', offset: 45 },
    { name: 'Sep', offset: 0 },
    { name: 'Oct', offset: 0 },
    { name: 'Nov', offset: 0 },
    { name: 'Dec', offset: 0 },
  ];

  const COLORS = ['#2E8B57', '#3CB371', '#66CDAA', '#8FBC8F'];

  const totalCredits = purchasedCredits.reduce((sum, credit) => sum + credit.quantity, 0);
  const totalCost = purchasedCredits.reduce((sum, credit) => sum + (credit.price * credit.quantity), 0);
  const uniqueProjects = new Set(purchasedCredits.map(credit => credit.id)).size;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <h3 className="text-3xl font-bold mb-1">{totalCredits} tCO₂e</h3>
              <p className="text-muted-foreground">Total Offset</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <h3 className="text-3xl font-bold mb-1">${totalCost.toFixed(2)}</h3>
              <p className="text-muted-foreground">Total Investment</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <h3 className="text-3xl font-bold mb-1">{uniqueProjects}</h3>
              <p className="text-muted-foreground">Projects Supported</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Offset</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis unit=" tCO₂e" />
                  <Tooltip 
                    formatter={(value) => [`${value} tCO₂e`, 'Carbon Offset']}
                    labelFormatter={(label) => `Month: ${label}`}
                  />
                  <Bar dataKey="offset" fill="#2E8B57" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Offset by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend />
                  <Tooltip 
                    formatter={(value) => [`${value} tCO₂e`, 'Amount']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PortfolioStats;
