import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { PenTool, Ruler, Grid3x3 } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-hero">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-white mb-4">
            Планировщик квартир
          </h1>
          <p className="text-xl text-white/90 max-w-2xl mx-auto">
            Создавайте точные планы помещений с автоматическим выравниванием линий и углов
          </p>
        </div>

        <div className="max-w-4xl mx-auto grid md:grid-cols-3 gap-6 mb-12">
          <Card className="bg-gradient-card border-white/20 shadow-medium hover:shadow-soft transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <PenTool className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Простое рисование</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Рисуйте контуры комнат мышью или пальцем на сенсорном экране
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="bg-gradient-card border-white/20 shadow-medium hover:shadow-soft transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                <Ruler className="h-6 w-6 text-accent" />
              </div>
              <CardTitle>Авто-выравнивание</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Линии автоматически выравниваются до идеальных углов 90°
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="bg-gradient-card border-white/20 shadow-medium hover:shadow-soft transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Grid3x3 className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Привязка к сетке</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Точное позиционирование элементов с помощью умной сетки
              </CardDescription>
            </CardContent>
          </Card>
        </div>

        <div className="text-center">
          <Button
            size="lg"
            onClick={() => navigate("/draw")}
            className="bg-white text-primary hover:bg-white/90 shadow-medium text-lg px-8 py-6 h-auto"
          >
            <PenTool className="mr-2 h-5 w-5" />
            Начать рисовать план квартиры
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Index;
