namespace BasicAppiumSample;

public partial class App : Application
{
		private readonly MainPage mainPage;

		public App(MainPage mainPage)
		{
				ArgumentNullException.ThrowIfNull(mainPage);

				InitializeComponent();
				this.mainPage = mainPage;
		}

		protected override Window CreateWindow(IActivationState? activationState)
		{
				return new Window(mainPage);
		}
}
