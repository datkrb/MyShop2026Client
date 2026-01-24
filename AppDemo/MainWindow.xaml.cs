using System;
using Microsoft.UI.Xaml;
using Windows.ApplicationModel;

namespace AppDemo
{
    public sealed partial class MainWindow : Window
    {
        private const string DataFileName = "demo_data.txt";

        public MainWindow()
        {
            this.InitializeComponent();
            LoadVersion();
            LoadData();
        }

        private async void LoadData()
        {
            try
            {
                Windows.Storage.StorageFolder localFolder = Windows.Storage.ApplicationData.Current.LocalFolder;
                Windows.Storage.StorageFile sampleFile = await localFolder.GetFileAsync(DataFileName);
                string text = await Windows.Storage.FileIO.ReadTextAsync(sampleFile);
                DataInput.Text = text;
                StatusText.Text = $"Hello {text}!";
            }
            catch (System.IO.FileNotFoundException)
            {
                StatusText.Text = "";
            }
            catch (System.Exception ex)
            {
                StatusText.Text = $"Error: {ex.Message}";
            }
        }

        private async void SaveButton_Click(object sender, RoutedEventArgs e)
        {
            try
            {
                Windows.Storage.StorageFolder localFolder = Windows.Storage.ApplicationData.Current.LocalFolder;
                Windows.Storage.StorageFile sampleFile = await localFolder.CreateFileAsync(DataFileName, Windows.Storage.CreationCollisionOption.ReplaceExisting);
                await Windows.Storage.FileIO.WriteTextAsync(sampleFile, DataInput.Text);
                StatusText.Text = $"Hello {DataInput.Text}!";
            }
            catch (System.Exception ex)
            {
                StatusText.Text = $"Error: {ex.Message}";
            }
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
