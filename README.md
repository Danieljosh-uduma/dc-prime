# dc-prime
DC Prime Isolo

## About the Project

This is a teen church application designed for watching sermons and finding the nearest church closest to you. The project aims to provide an easy-to-use platform for youth to stay connected with their church community.

## Built With

- **HTML5**: For structuring the content on the web.
- **TailwindCSS**: For styling the application with a utility-first CSS framework.
- **JavaScript**: For adding interactivity and dynamic features.

## Features

- Watch sermons online.
- Find the nearest church based on your location.
- User-friendly interface tailored for teens.

## Getting Started

To get a local copy up and running, follow these simple steps.

### Prerequisites

Make sure you have the following installed:
- A modern web browser
- Node.js and npm

### Installation
1. Clone the repo:
    ```sh
    git clone https://github.com/Danieljosh-uduma/dc-prime.git
    ```
2. Navigate to the project directory:
    ```sh
    cd dc-prime
    ```
3. Install the dependencies:
    ```sh
    npm install
    ```
4. Run the TailwindCSS build process:
    ```sh
    ./install-tailwind
    ./build-tailwind
    ```
5. Open the `index.html` file in your browser to view the application.

## Updating church details and sermons

Service time, address, contact details, giving account and the sermon list all live at the top of [`assets/js/app.js`](assets/js/app.js) in the `CHURCH` and `SERMONS` objects. Edit them there and every page updates. Fields marked `TODO` are still placeholders.

- Add a sermon video by putting its YouTube video ID in `youtube`. It then plays in a pop-up player.
- Add an MP3 link in `audio` to show a "Download audio" button, for people who want to save data.
- Discipleship sign-ups are sent to `whatsapp` if it's set, otherwise to `email`.

After changing any HTML or CSS, rebuild the stylesheet: `npx tailwindcss@3 -i ./assets/css/input.css -o ./assets/css/output.css --minify`

## Usage

- Navigate through the website to watch sermons.
- Use the location feature to find the nearest church.

## Contributing

Contributions are what make the open-source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

Distributed under the MIT License. See `LICENSE` for more information.

## Contact

Your Name - [danieludumajosh@gmail.com](mailto:danieludumajosh@gmail.com)

Project Link: [https://github.com/Danieljosh-uduma/dc-prime](https://github.com/Danieljosh-uduma/dc-prime)
Youth church website
