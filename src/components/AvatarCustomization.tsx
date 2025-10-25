import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Shuffle, Save, RotateCcw } from 'lucide-react';

interface AvatarCustomizationProps {
  onComplete: (avatarData: AvatarConfig) => void;
  onBack?: () => void;
}

interface AvatarConfig {
  bodyType: string;
  skinTone: string;
  hairStyle: string;
  hairColor: string;
  eyeStyle: string;
  eyeColor: string;
  outfit: string;
  accessory: string;
  personality: string;
}

export const AvatarCustomization: React.FC<AvatarCustomizationProps> = ({ onComplete, onBack }) => {
  const [avatarConfig, setAvatarConfig] = useState<AvatarConfig>({
    bodyType: 'default',
    skinTone: 'light',
    hairStyle: 'short',
    hairColor: 'brown',
    eyeStyle: 'normal',
    eyeColor: 'brown',
    outfit: 'casual',
    accessory: 'none',
    personality: 'motivator'
  });

  const options = {
    bodyType: ['slim', 'default', 'broad'],
    skinTone: ['light', 'medium', 'tan', 'dark'],
    hairStyle: ['short', 'long', 'curly', 'braids', 'spiky', 'bun'],
    hairColor: ['black', 'brown', 'blonde', 'red', 'blue', 'pink', 'purple'],
    eyeStyle: ['normal', 'large', 'sleepy', 'wink', 'glasses'],
    eyeColor: ['brown', 'blue', 'green', 'hazel', 'gray'],
    outfit: ['casual', 'formal', 'sporty', 'artsy', 'tech', 'vintage'],
    accessory: ['none', 'hat', 'headphones', 'bow', 'necklace', 'backpack'],
    personality: ['motivator', 'calm-coach', 'challenger', 'cheerful', 'wise-mentor']
  };

  const personalityDescriptions = {
    'motivator': 'Energetic and encouraging, always cheering you on!',
    'calm-coach': 'Patient and supportive, helps you stay focused.',
    'challenger': 'Pushes you to achieve more and overcome obstacles.',
    'cheerful': 'Bright and optimistic, makes learning fun!',
    'wise-mentor': 'Thoughtful and insightful, provides deep guidance.'
  };

  const updateConfig = (key: keyof AvatarConfig, value: string) => {
    setAvatarConfig(prev => ({ ...prev, [key]: value }));
  };

  const randomizeAvatar = () => {
    const randomConfig: AvatarConfig = {
      bodyType: options.bodyType[Math.floor(Math.random() * options.bodyType.length)],
      skinTone: options.skinTone[Math.floor(Math.random() * options.skinTone.length)],
      hairStyle: options.hairStyle[Math.floor(Math.random() * options.hairStyle.length)],
      hairColor: options.hairColor[Math.floor(Math.random() * options.hairColor.length)],
      eyeStyle: options.eyeStyle[Math.floor(Math.random() * options.eyeStyle.length)],
      eyeColor: options.eyeColor[Math.floor(Math.random() * options.eyeColor.length)],
      outfit: options.outfit[Math.floor(Math.random() * options.outfit.length)],
      accessory: options.accessory[Math.floor(Math.random() * options.accessory.length)],
      personality: options.personality[Math.floor(Math.random() * options.personality.length)]
    };
    setAvatarConfig(randomConfig);
  };

  const resetToDefault = () => {
    setAvatarConfig({
      bodyType: 'default',
      skinTone: 'light',
      hairStyle: 'short',
      hairColor: 'brown',
      eyeStyle: 'normal',
      eyeColor: 'brown',
      outfit: 'casual',
      accessory: 'none',
      personality: 'motivator'
    });
  };

  return (
    <div className="min-h-screen gradient-cosmic p-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="font-pixel text-4xl text-primary mb-4 animate-glow-pulse">
            Create Your Kyros Companion
          </h1>
          <p className="font-retro text-muted-foreground text-lg">
            Customize your pixelated learning companion who will guide you on your educational journey!
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Avatar Preview */}
          <Card className="card-pixel">
            <CardHeader>
              <CardTitle className="font-pixel text-center">Avatar Preview</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center">
              {/* Avatar Display */}
              <div className="w-64 h-64 bg-gradient-to-br from-purple-100 to-blue-100 rounded-lg border-4 border-primary/30 flex items-center justify-center mb-6 relative overflow-hidden">
                {/* Pixelated Avatar Representation */}
                <div className="relative">
                  {/* Body */}
                  <div className={`w-20 h-32 rounded-lg ${
                    avatarConfig.skinTone === 'light' ? 'bg-amber-100' :
                    avatarConfig.skinTone === 'medium' ? 'bg-amber-200' :
                    avatarConfig.skinTone === 'tan' ? 'bg-amber-300' : 'bg-amber-400'
                  } border-2 border-gray-800`}></div>
                  
                  {/* Head */}
                  <div className={`w-16 h-16 rounded-full ${
                    avatarConfig.skinTone === 'light' ? 'bg-amber-100' :
                    avatarConfig.skinTone === 'medium' ? 'bg-amber-200' :
                    avatarConfig.skinTone === 'tan' ? 'bg-amber-300' : 'bg-amber-400'
                  } border-2 border-gray-800 absolute -top-8 left-2`}>
                    
                    {/* Hair */}
                    <div className={`w-18 h-10 rounded-t-full ${
                      avatarConfig.hairColor === 'black' ? 'bg-gray-900' :
                      avatarConfig.hairColor === 'brown' ? 'bg-amber-800' :
                      avatarConfig.hairColor === 'blonde' ? 'bg-yellow-300' :
                      avatarConfig.hairColor === 'red' ? 'bg-red-500' :
                      avatarConfig.hairColor === 'blue' ? 'bg-blue-500' :
                      avatarConfig.hairColor === 'pink' ? 'bg-pink-400' : 'bg-purple-500'
                    } absolute -top-2 -left-1 border-2 border-gray-800`}></div>
                    
                    {/* Eyes */}
                    <div className="flex gap-2 absolute top-3 left-2">
                      <div className={`w-2 h-2 rounded-full ${
                        avatarConfig.eyeColor === 'brown' ? 'bg-amber-800' :
                        avatarConfig.eyeColor === 'blue' ? 'bg-blue-500' :
                        avatarConfig.eyeColor === 'green' ? 'bg-green-500' :
                        avatarConfig.eyeColor === 'hazel' ? 'bg-amber-600' : 'bg-gray-500'
                      }`}></div>
                      <div className={`w-2 h-2 rounded-full ${
                        avatarConfig.eyeColor === 'brown' ? 'bg-amber-800' :
                        avatarConfig.eyeColor === 'blue' ? 'bg-blue-500' :
                        avatarConfig.eyeColor === 'green' ? 'bg-green-500' :
                        avatarConfig.eyeColor === 'hazel' ? 'bg-amber-600' : 'bg-gray-500'
                      }`}></div>
                    </div>
                  </div>
                  
                  {/* Outfit */}
                  <div className={`w-20 h-20 rounded-lg ${
                    avatarConfig.outfit === 'casual' ? 'bg-blue-400' :
                    avatarConfig.outfit === 'formal' ? 'bg-gray-700' :
                    avatarConfig.outfit === 'sporty' ? 'bg-red-400' :
                    avatarConfig.outfit === 'artsy' ? 'bg-purple-400' :
                    avatarConfig.outfit === 'tech' ? 'bg-green-400' : 'bg-yellow-400'
                  } absolute top-8 border-2 border-gray-800`}></div>
                </div>
                
                {/* Floating pixels for effect */}
                <div className="absolute top-4 right-4 w-2 h-2 bg-primary animate-sparkle"></div>
                <div className="absolute bottom-6 left-6 w-1 h-1 bg-accent animate-float"></div>
              </div>

              {/* Personality Badge */}
              <Badge variant="outline" className="font-pixel text-lg px-4 py-2 mb-4">
                {avatarConfig.personality.replace('-', ' ').toUpperCase()}
              </Badge>
              
              <p className="text-sm text-muted-foreground text-center font-retro">
                {personalityDescriptions[avatarConfig.personality as keyof typeof personalityDescriptions]}
              </p>

              {/* Quick Actions */}
              <div className="flex gap-2 mt-6">
                <Button onClick={randomizeAvatar} variant="outline" size="sm" className="gap-2">
                  <Shuffle size={16} />
                  Random
                </Button>
                <Button onClick={resetToDefault} variant="ghost" size="sm" className="gap-2">
                  <RotateCcw size={16} />
                  Reset
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Customization Options */}
          <Card className="card-pixel">
            <CardHeader>
              <CardTitle className="font-pixel">Customization Options</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="appearance" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="appearance">Appearance</TabsTrigger>
                  <TabsTrigger value="personality">Personality</TabsTrigger>
                </TabsList>
                
                <TabsContent value="appearance" className="space-y-6">
                  {/* Body & Skin */}
                  <div>
                    <h4 className="font-pixel text-sm mb-3">Body & Skin</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="font-retro text-xs text-muted-foreground">Body Type</label>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {options.bodyType.map(type => (
                            <Button
                              key={type}
                              variant={avatarConfig.bodyType === type ? "default" : "outline"}
                              size="sm"
                              onClick={() => updateConfig('bodyType', type)}
                              className="font-retro text-xs"
                            >
                              {type}
                            </Button>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <label className="font-retro text-xs text-muted-foreground">Skin Tone</label>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {options.skinTone.map(tone => (
                            <Button
                              key={tone}
                              variant={avatarConfig.skinTone === tone ? "default" : "outline"}
                              size="sm"
                              onClick={() => updateConfig('skinTone', tone)}
                              className="font-retro text-xs"
                            >
                              {tone}
                            </Button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Hair */}
                  <div>
                    <h4 className="font-pixel text-sm mb-3">Hair</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="font-retro text-xs text-muted-foreground">Style</label>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {options.hairStyle.map(style => (
                            <Button
                              key={style}
                              variant={avatarConfig.hairStyle === style ? "default" : "outline"}
                              size="sm"
                              onClick={() => updateConfig('hairStyle', style)}
                              className="font-retro text-xs"
                            >
                              {style}
                            </Button>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <label className="font-retro text-xs text-muted-foreground">Color</label>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {options.hairColor.map(color => (
                            <Button
                              key={color}
                              variant={avatarConfig.hairColor === color ? "default" : "outline"}
                              size="sm"
                              onClick={() => updateConfig('hairColor', color)}
                              className="font-retro text-xs"
                            >
                              {color}
                            </Button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Eyes & Outfit */}
                  <div>
                    <h4 className="font-pixel text-sm mb-3">Eyes & Style</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="font-retro text-xs text-muted-foreground">Eye Color</label>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {options.eyeColor.map(color => (
                            <Button
                              key={color}
                              variant={avatarConfig.eyeColor === color ? "default" : "outline"}
                              size="sm"
                              onClick={() => updateConfig('eyeColor', color)}
                              className="font-retro text-xs"
                            >
                              {color}
                            </Button>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <label className="font-retro text-xs text-muted-foreground">Outfit</label>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {options.outfit.map(outfit => (
                            <Button
                              key={outfit}
                              variant={avatarConfig.outfit === outfit ? "default" : "outline"}
                              size="sm"
                              onClick={() => updateConfig('outfit', outfit)}
                              className="font-retro text-xs"
                            >
                              {outfit}
                            </Button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="personality" className="space-y-4">
                  <div>
                    <h4 className="font-pixel text-sm mb-3">Choose Your Companion's Personality</h4>
                    <div className="space-y-3">
                      {options.personality.map(personality => (
                        <div key={personality} 
                             className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                               avatarConfig.personality === personality 
                                 ? 'border-primary bg-primary/10' 
                                 : 'border-muted hover:border-primary/50'
                             }`}
                             onClick={() => updateConfig('personality', personality)}>
                          <div className="flex items-center justify-between">
                            <h5 className="font-pixel text-sm capitalize">
                              {personality.replace('-', ' ')}
                            </h5>
                            {avatarConfig.personality === personality && (
                              <Badge variant="default" className="font-retro text-xs">Selected</Badge>
                            )}
                          </div>
                          <p className="font-retro text-xs text-muted-foreground mt-1">
                            {personalityDescriptions[personality as keyof typeof personalityDescriptions]}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-center gap-4 mt-8">
          {onBack && (
            <Button onClick={onBack} variant="outline" size="lg">
              Back
            </Button>
          )}
          <Button 
            onClick={() => onComplete(avatarConfig)} 
            variant="hero" 
            size="xl" 
            className="gap-2 animate-glow-pulse"
          >
            <Save size={20} />
            Save & Continue
          </Button>
        </div>
      </div>
    </div>
  );
};