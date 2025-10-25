import React, { useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useWellbeing } from '@/store/wellbeingStore';
import { Eye, Volume2, Palette, Type } from 'lucide-react';

export const SensorySettings: React.FC = () => {
  const { state, updateSensorySettings } = useWellbeing();
  const { sensorySettings } = state;

  useEffect(() => {
    const root = document.documentElement;

    if (sensorySettings.highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }

    if (sensorySettings.reduceMotion) {
      root.classList.add('reduce-motion');
    } else {
      root.classList.remove('reduce-motion');
    }

    root.setAttribute('data-color-filter', sensorySettings.colorFilter);
    root.setAttribute('data-font-size', sensorySettings.fontSize);
  }, [sensorySettings]);

  return (
    <Card className="card-pixel">
      <CardHeader>
        <CardTitle className="font-pixel flex items-center gap-2">
          <Eye className="text-accent" size={20} />
          Sensory Settings
        </CardTitle>
        <CardDescription className="font-retro">
          Customize your experience for comfort and accessibility
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label htmlFor="high-contrast" className="font-retro text-sm">
                High Contrast Mode
              </Label>
              <p className="text-xs text-muted-foreground font-retro">
                Increase contrast for better visibility
              </p>
            </div>
            <Switch
              id="high-contrast"
              checked={sensorySettings.highContrast}
              onCheckedChange={(checked) => updateSensorySettings({ highContrast: checked })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label htmlFor="reduce-motion" className="font-retro text-sm">
                Reduce Motion
              </Label>
              <p className="text-xs text-muted-foreground font-retro">
                Minimize animations and transitions
              </p>
            </div>
            <Switch
              id="reduce-motion"
              checked={sensorySettings.reduceMotion}
              onCheckedChange={(checked) => updateSensorySettings({ reduceMotion: checked })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label htmlFor="haptic" className="font-retro text-sm">
                Haptic Feedback
              </Label>
              <p className="text-xs text-muted-foreground font-retro">
                Vibration feedback on interactions
              </p>
            </div>
            <Switch
              id="haptic"
              checked={sensorySettings.hapticFeedback}
              onCheckedChange={(checked) => updateSensorySettings({ hapticFeedback: checked })}
            />
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Palette size={16} className="text-accent" />
            <Label className="font-retro text-sm">Color Filter</Label>
          </div>
          <Select
            value={sensorySettings.colorFilter}
            onValueChange={(value) => updateSensorySettings({ colorFilter: value as any })}
          >
            <SelectTrigger className="font-retro">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none" className="font-retro">None</SelectItem>
              <SelectItem value="protanopia" className="font-retro">Protanopia (Red-Blind)</SelectItem>
              <SelectItem value="deuteranopia" className="font-retro">Deuteranopia (Green-Blind)</SelectItem>
              <SelectItem value="tritanopia" className="font-retro">Tritanopia (Blue-Blind)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Type size={16} className="text-accent" />
            <Label className="font-retro text-sm">Font Size</Label>
          </div>
          <Select
            value={sensorySettings.fontSize}
            onValueChange={(value) => updateSensorySettings({ fontSize: value as any })}
          >
            <SelectTrigger className="font-retro">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="small" className="font-retro">Small</SelectItem>
              <SelectItem value="medium" className="font-retro">Medium</SelectItem>
              <SelectItem value="large" className="font-retro">Large</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Volume2 size={16} className="text-accent" />
              <Label className="font-retro text-sm">Sound Volume</Label>
            </div>
            <span className="text-sm font-pixel text-muted-foreground">
              {sensorySettings.soundVolume}%
            </span>
          </div>
          <Slider
            value={[sensorySettings.soundVolume]}
            onValueChange={([value]) => updateSensorySettings({ soundVolume: value })}
            min={0}
            max={100}
            step={5}
            className="w-full"
          />
        </div>

        <div className="bg-accent/10 border border-accent rounded-lg p-3 text-center">
          <p className="text-xs font-retro text-muted-foreground">
            💡 These settings help create a comfortable learning environment tailored to your needs
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
