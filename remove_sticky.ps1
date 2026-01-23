# Script pour supprimer StickyRibbon de tous les fichiers
$files = @(
    "frontend\src\pages\entreprise\Cartes.jsx",
    "frontend\src\pages\entreprise\Abonnements.jsx",
    "frontend\src\pages\entreprise\Partenariats.jsx",
    "frontend\src\pages\entreprise\Scanner.jsx",
    "frontend\src\pages\entreprise\Statistiques.jsx",
    "frontend\src\pages\influenceur\Communaute.jsx",
    "frontend\src\pages\influenceur\Partenariats.jsx",
    "frontend\src\pages\influenceur\Statistiques.jsx"
)

foreach ($file in $files) {
    $fullPath = "d:\Projet E_cartes\$file"
    if (Test-Path $fullPath) {
        $content = Get-Content $fullPath -Raw
        
        # Supprimer l'import StickyRibbon
        $content = $content -replace "import StickyRibbon from '../../components/StickyRibbon'\r?\n", ""
        
        # Supprimer ribbonLinks
        $content = $content -replace "(?s)  const ribbonLinks = \[.*?\]\r?\n\r?\n", ""
        
        # Supprimer <StickyRibbon ... />
        $content = $content -replace "      <StickyRibbon user=\{user\} links=\{ribbonLinks\} showProfile.*?/>\r?\n", ""
        $content = $content -replace "      <StickyRibbon user=\{user\} links=\{ribbonLinks\} showProfile.*?/>\r?\n\r?\n", ""
        
        # Remplacer <Box> par <Box sx={{ mt: 8, pt: 2 }}>
        $content = $content -replace "    <Box>\r?\n      \r?\n      <Box sx=\{ mt: 8, pt: 2 \}>", "    <Box sx={{ mt: 8, pt: 2 }}>"
        $content = $content -replace "  return \(\r?\n    <Box>\r?\n      <StickyRibbon.*?\r?\n      \r?\n      <Box sx=\{ mt: 8, pt: 2 \}>", "  return (`n    <Box sx={{ mt: 8, pt: 2 }}>"
        
        Set-Content $fullPath $content -NoNewline
        Write-Host "Traité: $file"
    }
}
