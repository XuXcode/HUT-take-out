package com.sky.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.serializer.StringRedisSerializer;

@Configuration
@Slf4j
public class RedisConfiguration {

    @Bean
    public RedisTemplate redisTemplate(RedisConnectionFactory redisConnectionFactory){
        log.info("开始创建redis模板对象。。。");
        RedisTemplate redisTemplate = new RedisTemplate();
        StringRedisSerializer stringRedisSerializer = new StringRedisSerializer();
        //设置redis的连接工厂对象
        redisTemplate.setConnectionFactory(redisConnectionFactory);
        // 1. 设置redis key的序列化器
        redisTemplate.setKeySerializer(stringRedisSerializer);
        // 2. 设置redis value 的序列化器
        //redisTemplate.setValueSerializer(stringRedisSerializer);
        // 3. Hash 的 Key（字段名）序列化
        redisTemplate.setHashKeySerializer(stringRedisSerializer);
        // 4. Hash 的 Value（字段值）序列化
        //redisTemplate.setHashValueSerializer(stringRedisSerializer);
        return redisTemplate;
    }
}
