using Microsoft.UI.Xaml;
using Windows.ApplicationModel;

namespace AppDemo
{
    public sealed partial class MainWindow : Window
    {
        public MainWindow()
        {
            this.InitializeComponent();
            LoadVersion();
        }

        private void LoadVersion()
        {
            try
            {
                var version = Package.Current.Id.Version;
                VersionText.Text = $"v{version.Major}.{version.Minor}.{version.Build}.{version.Revision}";
            }
            catch
            {
                VersionText.Text = "v1.0.0.0 (Debug)";
            }
        }
    }
}
