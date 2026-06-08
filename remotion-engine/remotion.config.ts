import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setConcurrency(4);

// 用系统已装的 Chrome 当渲染器,绕开 Remotion 自带渲染器的下载(本机下载被代理打断)。
// 如换机器/Chrome 不在此路径,改这里即可;或删掉让 Remotion 自己下载。
Config.setBrowserExecutable("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome");
