package com.sky.properties;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "sky.baidu")
@Data
public class BaiduMapProperties {
    /**
     * 百度地图服务端AK
     */
    private String ak;

    /**
     * 商家地址
     */
    private String shopAddress;
}
