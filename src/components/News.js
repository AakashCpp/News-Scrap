import React, { Component } from "react";
import NewsItem from "./NewsItem";
import Spinner from "./Spinnner.js";
import PropTypes from "prop-types";
import InfiniteScroll from "react-infinite-scroll-component";
import "./News.css";

export class News extends Component {
  static defaultProps = {
    country: "in",
    pageSize: 20,
    category: "general",
    countryName: "India",
  };

  static propTypes = {
    country: PropTypes.string,
    pageSize: PropTypes.number,
    category: PropTypes.string,
    apiKey: PropTypes.string.isRequired,
    setProgress: PropTypes.func,
    countryName: PropTypes.string,
  };

  constructor(props) {
    super(props);

    this.state = {
      articles: [],
      loading: false,
      page: 1,
      totalArticles: 0,
    };

    document.title = `NewsCub - ${this.capitalizeFirstLetter(
      this.props.category
    )}`;
  }

  capitalizeFirstLetter = (string) => {
    return string.charAt(0).toUpperCase() + string.slice(1);
  };

  optimizeText = (text, limit) => {
    if (!text) return "";
    return text.length > limit ? text.slice(0, limit) + "..." : text;
  };

  async updateNews(page) {
    this.props.setProgress && this.props.setProgress(10);

    const url = `https://newsapi.org/v2/top-headlines?country=${this.props.country}&category=${this.props.category}&apiKey=${this.props.apiKey}&page=${page}&pageSize=${this.props.pageSize}`;

    this.setState({ loading: true });

    const response = await fetch(url);
    const parsedData = await response.json();

    this.props.setProgress && this.props.setProgress(70);

    this.setState({
      articles: parsedData.articles || [],
      totalArticles: parsedData.totalResults || 0,
      loading: false,
    });

    this.props.setProgress && this.props.setProgress(100);
  }

  async fetchMoreData() {
    const nextPage = this.state.page + 1;

    const url = `https://newsapi.org/v2/top-headlines?country=${this.props.country}&category=${this.props.category}&apiKey=${this.props.apiKey}&page=${nextPage}&pageSize=${this.props.pageSize}`;

    const response = await fetch(url);
    const parsedData = await response.json();

    this.setState({
      articles: this.state.articles.concat(parsedData.articles || []),
      totalArticles: parsedData.totalResults || this.state.totalArticles,
      page: nextPage,
    });
  }

  async componentDidMount() {
    this.updateNews(this.state.page);
  }

  render() {
    return (
      <>
        <h1 id="top-heading" className="text-center m-3">
          {this.props.countryName}{" "}
          {this.props.category === "general"
            ? "Top Headlines"
            : `${this.capitalizeFirstLetter(this.props.category)} News`}
        </h1>

        <InfiniteScroll
          dataLength={this.state.articles.length}
          next={this.fetchMoreData.bind(this)}
          hasMore={this.state.articles.length < this.state.totalArticles}
          loader={<Spinner />}
        >
          <div className="container">
            <div className="row">
              {this.state.articles.map((element, index) => (
                <div
                  className="col-md-6 col-lg-4 col-xxl-3 col-sm-6 my-3"
                  key={index}
                  align="center"
                >
                  <NewsItem
                    mode={this.props.mode}
                    title={this.optimizeText(element.title, 60)}
                    description={this.optimizeText(element.description, 100)}
                    imageUrl={
                      element.urlToImage ? element.urlToImage : "logo.png"
                    }
                    newsUrl={element.url}
                    author={element.author || "Unknown"}
                    date={element.publishedAt}
                    source={element.source?.name}
                  />
                </div>
              ))}
            </div>
          </div>
        </InfiniteScroll>
      </>
    );
  }
}

export default News;
