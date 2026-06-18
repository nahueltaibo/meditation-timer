namespace BasicAppiumSample;

public partial class MainPage : ContentPage
{
	int count = 0;

	public MainPage()
	{
		InitializeComponent();
	}

	private void OnCounterClicked(object sender, EventArgs e)
	{
		count++;

		CounterBtn.Text = CounterTextFormatter.Format(count);

		SemanticScreenReader.Announce(CounterBtn.Text);
	}
}