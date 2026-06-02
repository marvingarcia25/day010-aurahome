# Aura Home

Aura Home is a no-database smart home control surface built for the 1000 Days Challenge.

## Features

- Modern dashboard with home mode, security, energy, climate, and active device summaries.
- Room-based device controls for lights, climate, locks, sensors, and plugs.
- Browser-only state for toggles, sliders, scenes, schedules, and activity history.
- Automation scenes for Good Morning, Away, Movie Night, and Sleep.
- Responsive React UI served by a minimal ASP.NET Core static host.

## Run Locally

```powershell
cd ClientApp
npm install
npm run build
cd ..
dotnet run --project AuraHome.csproj
```

Open the URL printed by `dotnet run`.
