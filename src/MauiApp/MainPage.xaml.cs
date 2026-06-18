namespace BasicAppiumSample;

public partial class MainPage : ContentPage
{
	public MainPage(MeditationTimerViewModel viewModel)
	{
		ArgumentNullException.ThrowIfNull(viewModel);

		InitializeComponent();
		BindingContext = viewModel;
	}
}